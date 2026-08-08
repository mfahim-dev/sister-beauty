const Slot = require("../models/Slot");
const logAudit = require("../utils/auditLogger");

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
    res
      .status(500)
      .json({ message: "Error fetching slots", error: err.message });
  }
};

// POST create a new slot (admin use — adding availability)
exports.createSlot = async (req, res) => {
  try {
    const slot = new Slot(req.body);
    await slot.save();
    await logAudit({
      adminUsername: req.admin.username,
      action: "SLOT_CREATED",
      details: `Created slot ${slot._id} for ${slot.date.toISOString()} ${slot.startTime}-${slot.endTime}`,
      req,
    });
    res.status(201).json(slot);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Error creating slot", error: err.message });
  }
};

exports.updateSlot = async (req, res) => {
  try {
    const slot = await Slot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!slot) return res.status(404).json({ message: "Slot not found" });
    await logAudit({
      adminUsername: req.admin.username,
      action: "SLOT_UPDATED",
      details: `Updated slot ${slot._id}`,
      req,
    });
    res.json(slot);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Error updating slot", error: err.message });
  }
};

exports.deleteSlot = async (req, res) => {
  try {
    const existingSlot = await Slot.findById(req.params.id);
    if (!existingSlot) return res.status(404).json({ message: "Slot not found" });
    if (existingSlot.isBooked) {
      return res.status(400).json({
        message: "This slot has an active booking and cannot be deleted. Cancel the booking first.",
      });
    }

    const slot = await Slot.findOneAndDelete({ _id: req.params.id, isBooked: false });
    if (!slot) {
      return res.status(409).json({ message: "The slot changed and could not be deleted. Refresh and try again." });
    }
    await logAudit({
      adminUsername: req.admin.username,
      action: "SLOT_DELETED",
      details: `Deleted slot ${slot._id} for ${slot.date.toISOString()} ${slot.startTime}-${slot.endTime}`,
      req,
    });
    res.json({ message: "Slot removed" });
  } catch (err) {
    res
      .status(400)
      .json({ message: "Error removing slot", error: err.message });
  }
};
