const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    en: { type: String, required: true },
    it: { type: String, required: true }
  },
  description: {
    en: { type: String },
    it: { type: String }
  },
  type: { type: String, enum: ['service', 'product'], default: 'service' },
  price: { type: Number, required: true },
  durationMinutes: { type: Number }, // e.g. 90 for a 90-min appointment
  image: { type: String }, // URL or filename
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);