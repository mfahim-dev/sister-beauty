const Booking = require('../models/Booking');
const Slot = require('../models/Slot');

// POST create a booking
exports.createBooking = async (req, res) => {
  try {
    const { slot: slotId } = req.body;

    const slot = await Slot.findById(slotId);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });
    if (slot.isBooked) return res.status(409).json({ message: 'This slot is already booked' });

    const booking = new Booking(req.body);
    await booking.save();

    slot.isBooked = true;
    await slot.save();

    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ message: 'Error creating booking', error: err.message });
  }
};

// GET all bookings (admin use)
exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate('service').populate('slot');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching bookings', error: err.message });
  }
};