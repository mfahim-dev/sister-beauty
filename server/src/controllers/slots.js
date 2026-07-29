const Slot = require('../models/Slot');

// GET available slots (optionally filter by date)
exports.getSlots = async (req, res) => {
  try {
    const filter = { isBooked: false };
    if (req.query.date) {
      const start = new Date(req.query.date);
      const end = new Date(req.query.date);
      end.setDate(end.getDate() + 1);
      filter.date = { $gte: start, $lt: end };
    }
    const slots = await Slot.find(filter).sort({ date: 1, startTime: 1 });
    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching slots', error: err.message });
  }
};

// POST create a new slot (admin use — adding availability)
exports.createSlot = async (req, res) => {
  try {
    const slot = new Slot(req.body);
    await slot.save();
    res.status(201).json(slot);
  } catch (err) {
    res.status(400).json({ message: 'Error creating slot', error: err.message });
  }
};