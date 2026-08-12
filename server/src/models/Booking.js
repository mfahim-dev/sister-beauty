const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    // Optional only for legacy records; every new booking receives a unique reference.
    bookingReference: { type: String, unique: true, sparse: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "no-show", "cancelled"],
      default: "pending",
    },
    notes: { type: String },
    // Optional for legacy bookings created before email verification was introduced.
    customerEmailVerifiedAt: { type: Date },
    rescheduleCount: { type: Number, default: 0, min: 0 },
    lastRescheduledAt: { type: Date },
    rescheduleHistory: [{
      fromSlot: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true },
      toSlot: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true },
      changedBy: { type: String, enum: ["customer", "admin"], required: true },
      changedAt: { type: Date, default: Date.now },
    }],
    reminders: {
      twentyFourHourClaimedAt: { type: Date },
      twentyFourHourSentAt: { type: Date },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Booking", bookingSchema);
