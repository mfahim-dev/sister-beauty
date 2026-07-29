const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  date: { type: Date, required: true },       // e.g. 2026-08-10
  startTime: { type: String, required: true }, // e.g. "14:00"
  endTime: { type: String, required: true },
  isBooked: { type: Boolean, default: false },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' } // optional link
}, { timestamps: true });

module.exports = mongoose.model('Slot', slotSchema);