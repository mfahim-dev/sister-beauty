const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const Booking = require("../models/Booking");
const Slot = require("../models/Slot");
const Service = require("../models/Service");
const EmailVerification = require("../models/EmailVerification");
const { jwtSecret } = require("../config/env");
const {
  sendBookingConfirmationEmail,
  sendBookingCancellationEmail,
  sendBookingRescheduledEmail,
  sendBookingStatusEmail,
} = require("../utils/mailer");
const logAudit = require("../utils/auditLogger");
const { studioTodayAsSlotDate, slotHasNotStarted } = require("../utils/appointmentTime");

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const createReference = () => `SB-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
const hashTokenId = (tokenId) => crypto.createHmac("sha256", jwtSecret).update(tokenId).digest("hex");

function verifyCustomerEmail(email, token) {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, jwtSecret);
    return payload.purpose === "booking-email-verification" && payload.email === email && payload.jti
      ? payload
      : null;
  } catch (_error) {
    return null;
  }
}

const maskEmail = (email) => {
  const [local = "", domain = ""] = String(email || "").split("@");
  return domain ? `${local.slice(0, 1)}***@${domain}` : "";
};

const maskPhone = (phone) => {
  const value = String(phone || "");
  return value.length > 2 ? `${"•".repeat(Math.min(value.length - 2, 8))}${value.slice(-2)}` : value;
};

const maskName = (name) => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] || "";
  return `${parts[0]} ${parts.at(-1).slice(0, 1)}.`;
};

function toPublicBooking(booking) {
  const source = booking?.toObject ? booking.toObject() : booking;
  if (!source) return null;
  return {
    _id: source._id,
    bookingReference: source.bookingReference,
    customerName: maskName(source.customerName),
    customerEmail: maskEmail(source.customerEmail),
    customerPhone: maskPhone(source.customerPhone),
    status: source.status,
    createdAt: source.createdAt,
    service: source.service && typeof source.service === "object"
      ? {
          _id: source.service._id,
          name: source.service.name,
          price: source.service.price,
          durationMinutes: source.service.durationMinutes,
        }
      : source.service,
    slot: source.slot && typeof source.slot === "object"
      ? {
          _id: source.slot._id,
          date: source.slot.date,
          startTime: source.slot.startTime,
          endTime: source.slot.endTime,
        }
      : source.slot,
  };
}

async function releaseBookingClaims({ slot, verification }) {
  const rollbacks = [];
  if (slot) {
    rollbacks.push(Slot.findByIdAndUpdate(slot._id, { isBooked: false, $unset: { service: 1 } }));
  }
  if (verification) {
    rollbacks.push(EmailVerification.updateOne(
      { _id: verification._id, consumedAt: verification.consumedAt },
      { $unset: { consumedAt: 1 } },
    ));
  }
  await Promise.allSettled(rollbacks);
}

async function deliverNotification(sender, payload) {
  try {
    const result = await sender(payload);
    return result?.delivered !== false;
  } catch (error) {
    console.error(`Customer email failed: ${error.message}`);
    return false;
  }
}

exports.createBooking = async (req, res) => {
  let claimedSlot = null;
  let claimedVerification = null;
  let createdBooking = null;
  try {
    const {
      slot: slotId,
      service: serviceId,
      customerName,
      customerEmail,
      customerPhone,
      notes,
      emailVerificationToken,
    } = req.body;
    const email = normalizeEmail(customerEmail);

    if (!customerName?.trim() || !email || !customerPhone || !slotId || !serviceId) {
      return res.status(400).json({ message: "Name, verified email, phone, service, and slot are required." });
    }
    const verificationPayload = verifyCustomerEmail(email, emailVerificationToken);
    if (!verificationPayload) {
      return res.status(403).json({ message: "Verify this email address again before booking." });
    }

    const service = await Service.findOne({ _id: serviceId, active: true });
    if (!service) return res.status(404).json({ message: "Service not found or unavailable." });

    claimedVerification = await EmailVerification.findOneAndUpdate(
      {
        email,
        tokenIdHash: hashTokenId(verificationPayload.jti),
        verifiedAt: { $exists: true },
        consumedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
      },
      { $set: { consumedAt: new Date() } },
      { new: true },
    );
    if (!claimedVerification) {
      return res.status(403).json({ message: "This email verification has expired or was already used." });
    }

    claimedSlot = await Slot.findOneAndUpdate(
      { _id: slotId, isBooked: false, date: { $gte: studioTodayAsSlotDate() } },
      { $set: { isBooked: true, service: serviceId } },
      { new: true },
    );
    if (!claimedSlot || !slotHasNotStarted(claimedSlot)) {
      await releaseBookingClaims({ slot: claimedSlot, verification: claimedVerification });
      claimedSlot = null;
      claimedVerification = null;
      return res.status(409).json({ message: "This slot is no longer available." });
    }

    createdBooking = await Booking.create({
      bookingReference: createReference(),
      customerName: customerName.trim(),
      customerEmail: email,
      customerPhone,
      service: serviceId,
      slot: slotId,
      status: "confirmed",
      notes: notes?.trim(),
      customerEmailVerifiedAt: new Date(),
    });
    let populatedBooking = createdBooking;
    try {
      populatedBooking = await Booking.findById(createdBooking._id).populate("service").populate("slot");
    } catch (error) {
      console.error(`Booking population failed: ${error.message}`);
    }
    const emailDelivered = await deliverNotification(sendBookingConfirmationEmail, {
      booking: populatedBooking,
      service: populatedBooking.service || service,
      slot: populatedBooking.slot || claimedSlot,
    });

    return res.status(201).json({ ...populatedBooking.toObject(), emailDelivered });
  } catch (error) {
    if (!createdBooking) {
      await releaseBookingClaims({ slot: claimedSlot, verification: claimedVerification });
    }
    const duplicateReference = error?.code === 11000;
    return res.status(duplicateReference ? 409 : 400).json({
      message: duplicateReference ? "Please retry your booking." : "Error creating booking",
      error: error.message,
    });
  }
};

exports.getBookings = async (_req, res) => {
  try {
    const bookings = await Booking.find().populate("service").populate("slot").sort({ createdAt: -1 });
    return res.json(bookings);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching bookings", error: error.message });
  }
};

exports.updateBooking = async (req, res) => {
  let reopenedSlot = null;
  let statusSaved = false;
  try {
    const validStatuses = ["pending", "confirmed", "completed", "no-show", "cancelled"];
    const { status } = req.body;
    if (!validStatuses.includes(status)) return res.status(400).json({ message: "Invalid booking status" });

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    const previousStatus = booking.status;

    if (previousStatus === "cancelled" && status !== "cancelled" && booking.slot) {
      reopenedSlot = await Slot.findOneAndUpdate(
        { _id: booking.slot, isBooked: false },
        { $set: { isBooked: true, service: booking.service } },
        { new: true },
      );
      if (!reopenedSlot) {
        return res.status(409).json({
          message: "This booking cannot be reopened because its original slot is no longer available.",
        });
      }
    }

    booking.status = status;
    await booking.save();
    statusSaved = true;
    if (status === "cancelled" && booking.slot) {
      await Slot.findByIdAndUpdate(booking.slot, { isBooked: false, $unset: { service: 1 } });
    }

    const updatedBooking = await Booking.findById(booking._id).populate("service").populate("slot");
    await logAudit({
      adminUsername: req.admin.username,
      action: "BOOKING_STATUS_UPDATED",
      details: `Updated booking ${booking.bookingReference} from ${previousStatus} to ${status}`,
      req,
    });
    if (previousStatus !== status) {
      const sender = status === "cancelled" ? sendBookingCancellationEmail : sendBookingStatusEmail;
      await deliverNotification(sender, {
        booking: updatedBooking,
        service: updatedBooking.service,
        slot: updatedBooking.slot,
      });
    }
    return res.json(updatedBooking);
  } catch (error) {
    if (reopenedSlot && !statusSaved) {
      await Promise.allSettled([
        Slot.findByIdAndUpdate(reopenedSlot._id, { isBooked: false, $unset: { service: 1 } }),
      ]);
    }
    return res.status(500).json({ message: "Error updating booking", error: error.message });
  }
};

exports.lookupBookings = async (req, res) => {
  try {
    const referenceCode = String(req.body.referenceCode || "").trim().toUpperCase();
    if (!referenceCode) return res.status(400).json({ message: "Enter your booking reference code." });
    const booking = await Booking.findOne({ bookingReference: referenceCode })
      .populate("service")
      .populate("slot");
    return res.json(booking ? [toPublicBooking(booking)] : []);
  } catch (error) {
    return res.status(500).json({ message: "Error looking up appointment", error: error.message });
  }
};

exports.cancelBookingByClient = async (req, res) => {
  try {
    const referenceCode = String(req.body.referenceCode || "").trim().toUpperCase();
    if (!referenceCode) return res.status(400).json({ message: "Booking reference code is required." });

    const booking = await Booking.findOneAndUpdate(
      {
        bookingReference: referenceCode,
        status: { $nin: ["cancelled", "completed", "no-show"] },
      },
      { $set: { status: "cancelled" } },
      { new: true },
    );
    if (!booking) {
      const existing = await Booking.exists({ bookingReference: referenceCode });
      return res.status(existing ? 400 : 404).json({
        message: existing
          ? "This appointment can no longer be cancelled."
          : "No appointment matches this reference code.",
      });
    }
    await Slot.findByIdAndUpdate(booking.slot, { isBooked: false, $unset: { service: 1 } });
    const populated = await Booking.findById(booking._id).populate("service").populate("slot");
    const emailDelivered = await deliverNotification(sendBookingCancellationEmail, {
      booking: populated,
      service: populated.service,
      slot: populated.slot,
    });
    return res.json({
      message: `Appointment ${booking.bookingReference} has been cancelled.`,
      booking: toPublicBooking(populated),
      emailDelivered,
    });
  } catch (error) {
    return res.status(500).json({ message: "Error cancelling appointment", error: error.message });
  }
};

exports.rescheduleBookingByClient = async (req, res) => {
  let claimedNewSlot = null;
  let bookingSaved = false;

  try {
    const referenceCode = String(req.body.referenceCode || "").trim().toUpperCase();
    const { newSlotId } = req.body;
    const booking = await Booking.findOne({
      bookingReference: referenceCode,
      status: { $in: ["pending", "confirmed"] },
    });

    if (!booking) {
      return res.status(404).json({
        message: "This appointment was not found or can no longer be rescheduled.",
      });
    }
    if (String(booking.slot) === String(newSlotId)) {
      return res.status(400).json({ message: "Choose a different appointment time." });
    }
    if (booking.rescheduleCount >= 3) {
      return res.status(400).json({
        message: "This appointment has reached the online rescheduling limit. Please contact the studio.",
      });
    }

    const oldSlot = await Slot.findById(booking.slot);
    if (!oldSlot) {
      return res.status(409).json({ message: "The original appointment slot is unavailable." });
    }

    claimedNewSlot = await Slot.findOneAndUpdate(
      { _id: newSlotId, isBooked: false, date: { $gte: studioTodayAsSlotDate() } },
      { $set: { isBooked: true, service: booking.service } },
      { new: true },
    );
    if (claimedNewSlot && !slotHasNotStarted(claimedNewSlot)) {
      await Slot.findByIdAndUpdate(claimedNewSlot._id, { isBooked: false, $unset: { service: 1 } });
      claimedNewSlot = null;
    }
    if (!claimedNewSlot) {
      return res.status(409).json({ message: "That appointment time is no longer available. Choose another slot." });
    }

    // Apply the move only if the booking still points at the slot we read and is
    // still under the limit, so concurrent requests cannot both win.
    const now = new Date();
    const updated = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        slot: oldSlot._id,
        status: { $in: ["pending", "confirmed"] },
        $or: [{ rescheduleCount: { $lt: 3 } }, { rescheduleCount: { $exists: false } }],
      },
      {
        $set: { slot: claimedNewSlot._id, lastRescheduledAt: now },
        $inc: { rescheduleCount: 1 },
        $push: {
          rescheduleHistory: {
            fromSlot: oldSlot._id,
            toSlot: claimedNewSlot._id,
            changedBy: "customer",
            changedAt: now,
          },
        },
        // The new time needs its own 24h reminder.
        $unset: {
          "reminders.twentyFourHourSentAt": 1,
          "reminders.twentyFourHourClaimedAt": 1,
        },
      },
      { new: true },
    );
    if (!updated) {
      await Slot.findByIdAndUpdate(claimedNewSlot._id, {
        isBooked: false,
        $unset: { service: 1 },
      });
      claimedNewSlot = null;
      return res.status(409).json({
        message: "This appointment was just changed. Refresh and try again.",
      });
    }
    bookingSaved = true;

    await Slot.findOneAndUpdate(
      { _id: oldSlot._id, isBooked: true },
      { $set: { isBooked: false }, $unset: { service: 1 } },
    );

    const populated = await Booking.findById(booking._id).populate("service").populate("slot");
    await logAudit({
      adminUsername: "Customer self-service",
      action: "BOOKING_RESCHEDULED",
      details: `Rescheduled ${referenceCode} from slot ${oldSlot._id} to ${claimedNewSlot._id}`,
      req,
    });
    const emailDelivered = await deliverNotification(sendBookingRescheduledEmail, {
      booking: populated,
      service: populated.service,
      slot: populated.slot,
      previousSlot: oldSlot,
    });

    return res.json({
      message: `Appointment ${referenceCode} has been rescheduled.`,
      booking: toPublicBooking(populated),
      emailDelivered,
    });
  } catch (error) {
    if (claimedNewSlot && !bookingSaved) {
      await Slot.findByIdAndUpdate(claimedNewSlot._id, {
        isBooked: false,
        $unset: { service: 1 },
      });
    }
    return res.status(500).json({ message: "Error rescheduling appointment", error: error.message });
  }
};
