const Booking = require("../models/Booking");
const Slot = require("../models/Slot");
const Service = require("../models/Service");
const { sendBookingConfirmationEmail } = require("../utils/mailer");
const logAudit = require("../utils/auditLogger");

// POST create a booking
exports.createBooking = async (req, res) => {
  try {
    const { slot: slotId, service: serviceId } = req.body;

    const slot = await Slot.findById(slotId);
    if (!slot) return res.status(404).json({ message: "Slot not found" });
    if (slot.isBooked)
      return res.status(409).json({ message: "This slot is already booked" });

    const service = await Service.findById(serviceId);

    // Generate unique reference code (e.g. SB-8492)
    const refCode = "SB-" + Math.floor(1000 + Math.random() * 9000);

    const booking = new Booking({
      ...req.body,
      bookingReference: refCode,
    });
    await booking.save();

    slot.isBooked = true;
    await slot.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate("service")
      .populate("slot");

    if (req.admin) {
      await logAudit({
        adminUsername: req.admin.username,
        action: 'BOOKING_CREATED',
        details: `Booking ${refCode} created by Admin`,
        req
      });
    }

    res.status(201).json(populatedBooking);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Error creating booking", error: err.message });
  }
};

// GET all bookings (admin use)
exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate("service").populate("slot");
    res.json(bookings);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching bookings", error: err.message });
  }
};

// PUT update booking status (admin use)
exports.updateBooking = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "pending",
      "confirmed",
      "completed",
      "no-show",
      "cancelled",
    ];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid booking status" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (status) {
      booking.status = status;
      // If status is cancelled, release the slot so others can book it
      if (status === "cancelled" && booking.slot) {
        await Slot.findByIdAndUpdate(booking.slot, { isBooked: false });
      }
    }
    await booking.save();

    const updatedBooking = await Booking.findById(req.params.id)
      .populate("service")
      .populate("slot");

    if (req.admin) {
      await logAudit({
        adminUsername: req.admin.username,
        action: 'BOOKING_STATUS_UPDATED',
        details: `Updated booking ${booking.bookingReference || booking._id} status to: ${status}`,
        req
      });
    }

    res.json(updatedBooking);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating booking", error: err.message });
  }
};

// POST lookup bookings by Reference Code or Email
exports.lookupBookings = async (req, res) => {
  try {
    const { referenceCode, email } = req.body;
    if (!referenceCode && !email) {
      return res
        .status(400)
        .json({ message: "Please enter your Booking Reference Code or Email address." });
    }

    let query = { status: { $nin: ["cancelled", "missed"] } };
    if (referenceCode) {
      const trimmedRef = referenceCode.trim().toUpperCase();
      query.$or = [
        { bookingReference: trimmedRef },
        { _id: trimmedRef.match(/^[0-9a-fA-F]{24}$/) ? trimmedRef : null },
      ];
    } else if (email) {
      query.customerEmail = email.trim().toLowerCase();
    }

    const bookings = await Booking.find(query)
      .populate("service")
      .populate("slot")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error looking up appointment", error: err.message });
  }
};

// POST cancel booking by client using Reference Code (Free cancellation)
exports.cancelBookingByClient = async (req, res) => {
  try {
    const { referenceCode, bookingId } = req.body;
    if (!referenceCode && !bookingId) {
      return res
        .status(400)
        .json({ message: "Booking Reference Code is required." });
    }

    let booking = null;
    if (referenceCode) {
      const trimmedRef = referenceCode.trim().toUpperCase();
      booking = await Booking.findOne({
        $or: [
          { bookingReference: trimmedRef },
          { _id: trimmedRef.match(/^[0-9a-fA-F]{24}$/) ? trimmedRef : null },
        ],
      }).populate("slot");
    } else if (bookingId) {
      booking = await Booking.findById(bookingId).populate("slot");
    }

    if (!booking) {
      return res.status(404).json({ message: "No active appointment found matching this Reference Code." });
    }

    if (booking.status === "cancelled" || booking.status === "missed") {
      return res
        .status(400)
        .json({ message: "This appointment has already been dismissed or marked as missed." });
    }

    if (booking.status === "completed") {
      return res
        .status(400)
        .json({ message: "Past completed appointments cannot be cancelled." });
    }

    booking.status = "cancelled";
    await booking.save();

    // Release slot back to available status
    if (booking.slot) {
      await Slot.findByIdAndUpdate(booking.slot._id || booking.slot, {
        isBooked: false,
      });
    }

    res.json({
      message: `Appointment ${booking.bookingReference || booking._id} has been cancelled free of charge. Your reserved slot has been released.`,
      booking,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error cancelling appointment", error: err.message });
  }
};
