const Booking = require('../models/Booking');

exports.getAnalytics = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();

    const byService = await Booking.aggregate([
      { $group: { _id: "$service", count: { $sum: 1 } } },
      { $lookup: { from: "services", localField: "_id", foreignField: "_id", as: "service" } },
      { $unwind: "$service" },
      { $project: { name: "$service.name.en", count: 1, _id: 0 } },
    ]);

    const byMonth = await Booking.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({ totalBookings, byService, byMonth });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching analytics', error: err.message });
  }
};