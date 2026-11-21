const Slot = require("../models/Slot");
const logAudit = require("../utils/auditLogger");
const { studioTodayAsSlotDate, slotHasNotStarted } = require("../utils/appointmentTime");

const toTime = (totalMinutes) => {
  const hour = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const minute = String(totalMinutes % 60).padStart(2, "0");
  return `${hour}:${minute}`;
};

const timeToMinutes = (time) => {
  const [hour, minute] = time.split(":").map(Number);
  return (hour * 60) + minute;
};

// GET available slots (optionally filter by date)
exports.getSlots = async (req, res) => {
  try {
    const now = new Date();
    const filter = { isBooked: false, date: { $gte: studioTodayAsSlotDate(now) } };
    if (req.query.date) {
      const dateText = String(req.query.date);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
        return res.status(400).json({ message: "Enter a valid date in YYYY-MM-DD format." });
      }
      const start = new Date(`${dateText}T00:00:00.000Z`);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      filter.date = { $gte: start, $lt: end };
    }
    const slots = await Slot.find(filter).sort({ date: 1, startTime: 1 });
    // Hide past days and times that have already started today (studio time).
    res.json(slots.filter((slot) => slotHasNotStarted(slot, now)));
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching slots", error: err.message });
  }
};

exports.getAdminSlots = async (_req, res) => {
  try {
    const slots = await Slot.find().sort({ date: -1, startTime: 1 }).limit(1000);
    return res.json(slots);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching admin slots", error: error.message });
  }
};

// POST create a new slot (admin use — adding availability)
exports.createSlot = async (req, res) => {
  try {
    const date = new Date(`${String(req.body.date).slice(0, 10)}T00:00:00.000Z`);
    const duplicate = await Slot.exists({
      date,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
    });
    if (duplicate) {
      return res.status(409).json({ message: "This appointment slot already exists." });
    }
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

exports.generateSlots = async (req, res) => {
  try {
    const {
      dateFrom,
      dateTo,
      daysOfWeek,
      startTime,
      endTime,
      slotDurationMinutes,
      bufferMinutes = 0,
    } = req.body;
    const rangeStart = new Date(`${dateFrom}T00:00:00.000Z`);
    const rangeEnd = new Date(`${dateTo}T00:00:00.000Z`);
    const daySet = new Set(daysOfWeek);
    const openingMinutes = timeToMinutes(startTime);
    const closingMinutes = timeToMinutes(endTime);
    const stepMinutes = Number(slotDurationMinutes) + Number(bufferMinutes);
    const operations = [];

    for (let date = new Date(rangeStart); date <= rangeEnd; date.setUTCDate(date.getUTCDate() + 1)) {
      if (!daySet.has(date.getUTCDay())) continue;
      for (
        let start = openingMinutes;
        start + Number(slotDurationMinutes) <= closingMinutes;
        start += stepMinutes
      ) {
        const slotDate = new Date(date);
        const slotStart = toTime(start);
        const slotEnd = toTime(start + Number(slotDurationMinutes));
        operations.push({
          updateOne: {
            filter: { date: slotDate, startTime: slotStart, endTime: slotEnd },
            update: { $setOnInsert: { date: slotDate, startTime: slotStart, endTime: slotEnd, isBooked: false } },
            upsert: true,
          },
        });
      }
    }

    if (operations.length === 0) {
      return res.status(400).json({ message: "These schedule rules do not produce any appointment slots." });
    }
    if (operations.length > 500) {
      return res.status(400).json({ message: "This schedule would create more than 500 slots. Use a shorter range." });
    }

    const result = await Slot.bulkWrite(operations, { ordered: false });
    await logAudit({
      adminUsername: req.admin.username,
      action: "SLOT_CREATED",
      details: `Generated ${result.upsertedCount} slots from ${dateFrom} to ${dateTo}; ${operations.length - result.upsertedCount} already existed`,
      req,
    });
    return res.status(201).json({
      message: `Generated ${result.upsertedCount} new appointment slots.`,
      created: result.upsertedCount,
      skipped: operations.length - result.upsertedCount,
    });
  } catch (error) {
    return res.status(400).json({ message: "Error generating appointment slots", error: error.message });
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
