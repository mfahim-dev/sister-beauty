const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: { type: String },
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
  },
  { timestamps: true },
);

module.exports = mongoose.model("Booking", bookingSchema);
