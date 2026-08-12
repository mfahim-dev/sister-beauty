const Booking = require('../models/Booking');
const Slot = require('../models/Slot');

exports.getAnalytics = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();

    const byService = await Booking.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: "$service", count: { $sum: 1 } } },
      { $lookup: { from: "services", localField: "_id", foreignField: "_id", as: "service" } },
      { $unwind: "$service" },
      { $project: { name: "$service.name.en", count: 1, _id: 0 } },
    ]);

    const byMonth = await Booking.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt", timezone: "Europe/Rome" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const statusBreakdown = await Booking.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const revenueResult = await Booking.aggregate([
      { $match: { status: "completed" } },
      { $lookup: { from: "services", localField: "service", foreignField: "_id", as: "service" } },
      { $unwind: "$service" },
      { $group: { _id: null, total: { $sum: "$service.price" } } },
    ]);

    const repeatCustomersResult = await Booking.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: { $toLower: "$customerEmail" }, bookings: { $sum: 1 } } },
      { $match: { bookings: { $gte: 2 } } },
      { $count: "customers" },
    ]);

    const [totalSlots, bookedSlots] = await Promise.all([
      Slot.countDocuments(),
      Slot.countDocuments({ isBooked: true }),
    ]);
    const occupancyRate = totalSlots > 0 ? Math.round((bookedSlots / totalSlots) * 1000) / 10 : 0;

    res.json({
      totalBookings,
      byService,
      byMonth,
      statusBreakdown,
      estimatedCompletedRevenue: revenueResult[0]?.total || 0,
      repeatCustomers: repeatCustomersResult[0]?.customers || 0,
      occupancy: { totalSlots, bookedSlots, rate: occupancyRate },
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching analytics', error: err.message });
  }
};
