const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const Booking = require("../models/Booking");
const Slot = require("../models/Slot");
const Service = require("../models/Service");
const { jwtSecret } = require("../config/env");
const {
  sendBookingConfirmationEmail,
  sendBookingCancellationEmail,
  sendBookingStatusEmail,
} = require("../utils/mailer");
const logAudit = require("../utils/auditLogger");

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const createReference = () => `SB-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

function verifyCustomerEmail(email, token) {
  if (!token) return false;
  try {
    const payload = jwt.verify(token, jwtSecret);
    return payload.purpose === "booking-email-verification" && payload.email === email;
  } catch (_error) {
    return false;
  }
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
    if (!verifyCustomerEmail(email, emailVerificationToken)) {
      return res.status(403).json({ message: "Verify this email address again before booking." });
    }

    const service = await Service.findOne({ _id: serviceId, active: true });
    if (!service) return res.status(404).json({ message: "Service not found or unavailable." });

    claimedSlot = await Slot.findOneAndUpdate(
      { _id: slotId, isBooked: false },
      { $set: { isBooked: true, service: serviceId } },
      { new: true },
    );
    if (!claimedSlot) return res.status(409).json({ message: "This slot is no longer available." });

    const booking = await Booking.create({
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
    const populatedBooking = await Booking.findById(booking._id).populate("service").populate("slot");
    const emailDelivered = await deliverNotification(sendBookingConfirmationEmail, {
      booking: populatedBooking,
      service: populatedBooking.service,
      slot: populatedBooking.slot,
    });

    return res.status(201).json({ ...populatedBooking.toObject(), emailDelivered });
  } catch (error) {
    if (claimedSlot) await Slot.findByIdAndUpdate(claimedSlot._id, { isBooked: false, $unset: { service: 1 } });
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
  try {
    const validStatuses = ["pending", "confirmed", "completed", "no-show", "cancelled"];
    const { status } = req.body;
    if (!validStatuses.includes(status)) return res.status(400).json({ message: "Invalid booking status" });

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    const previousStatus = booking.status;
    booking.status = status;
    await booking.save();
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
    return res.json(booking ? [booking] : []);
  } catch (error) {
    return res.status(500).json({ message: "Error looking up appointment", error: error.message });
  }
};

exports.cancelBookingByClient = async (req, res) => {
  try {
    const referenceCode = String(req.body.referenceCode || "").trim().toUpperCase();
    if (!referenceCode) return res.status(400).json({ message: "Booking reference code is required." });

    const booking = await Booking.findOne({ bookingReference: referenceCode });
    if (!booking) return res.status(404).json({ message: "No appointment matches this reference code." });
    if (["cancelled", "completed", "no-show"].includes(booking.status)) {
      return res.status(400).json({ message: "This appointment can no longer be cancelled." });
    }

    booking.status = "cancelled";
    await booking.save();
    await Slot.findByIdAndUpdate(booking.slot, { isBooked: false, $unset: { service: 1 } });
    const populated = await Booking.findById(booking._id).populate("service").populate("slot");
    const emailDelivered = await deliverNotification(sendBookingCancellationEmail, {
      booking: populated,
      service: populated.service,
      slot: populated.slot,
    });
    return res.json({
      message: `Appointment ${booking.bookingReference} has been cancelled.`,
      booking: populated,
      emailDelivered,
    });
  } catch (error) {
    return res.status(500).json({ message: "Error cancelling appointment", error: error.message });
  }
};
