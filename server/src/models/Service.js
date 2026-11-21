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
  category: { type: String, enum: ['lashes', 'brows', 'other'] },
  price: { type: Number, required: true },
  durationMinutes: { type: Number }, // e.g. 90 for a 90-min appointment
  image: { type: String }, // URL or filename
  active: { type: Boolean, default: true }
}, { timestamps: true });

// Services created before `category` existed get one from their English/Italian name.
const inferServiceCategory = (service) => {
  if (service?.category) return service.category;
  const name = `${service?.name?.en || ''} ${service?.name?.it || ''}`.toLowerCase();
  if (/brow|sopraccigli/.test(name)) return 'brows';
  if (/lash|cigli/.test(name)) return 'lashes';
  return 'other';
};

module.exports = mongoose.model('Service', serviceSchema);
module.exports.inferServiceCategory = inferServiceCategory;