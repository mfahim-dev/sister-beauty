const mongoose = require("mongoose");

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const minutes = (time) => {
  const [hour, minute] = String(time || "").split(":").map(Number);
  return (hour * 60) + minute;
};

function validateSlotPayload(kind, body = {}, params = {}) {
  const errors = [];
  if (kind === "id" && !mongoose.isObjectIdOrHexString(params.id)) {
    errors.push("Invalid slot identifier.");
  }

  if (["create", "update"].includes(kind)) {
    const date = String(body.date || "").slice(0, 10);
    if (!DATE_PATTERN.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00.000Z`))) {
      errors.push("Enter a valid slot date.");
    }
    if (!TIME_PATTERN.test(body.startTime) || !TIME_PATTERN.test(body.endTime)) {
      errors.push("Enter valid start and end times.");
    } else if (minutes(body.endTime) <= minutes(body.startTime)) {
      errors.push("The end time must be later than the start time.");
    }
  }

  if (kind === "generate") {
    const from = String(body.dateFrom || "");
    const to = String(body.dateTo || "");
    if (!DATE_PATTERN.test(from) || !DATE_PATTERN.test(to)) {
      errors.push("Enter valid schedule start and end dates.");
    } else {
      const fromDate = new Date(`${from}T00:00:00.000Z`);
      const toDate = new Date(`${to}T00:00:00.000Z`);
      const rangeDays = (toDate - fromDate) / 86400000;
      if (rangeDays < 0 || rangeDays > 90) {
        errors.push("The schedule range must be between 1 and 90 days.");
      }
    }
    if (!TIME_PATTERN.test(body.startTime) || !TIME_PATTERN.test(body.endTime)) {
      errors.push("Enter valid operating hours.");
    } else if (minutes(body.endTime) <= minutes(body.startTime)) {
      errors.push("Operating hours must end after they start.");
    }
    const duration = Number(body.slotDurationMinutes);
    const buffer = Number(body.bufferMinutes || 0);
    if (!Number.isInteger(duration) || duration < 15 || duration > 240) {
      errors.push("Slot duration must be between 15 and 240 minutes.");
    }
    if (!Number.isInteger(buffer) || buffer < 0 || buffer > 120) {
      errors.push("Buffer time must be between 0 and 120 minutes.");
    }
    if (!Array.isArray(body.daysOfWeek) || body.daysOfWeek.length === 0
      || body.daysOfWeek.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
      errors.push("Select at least one valid operating day.");
    }
  }
  return errors;
}

const validate = (kind) => (req, res, next) => {
  const errors = validateSlotPayload(kind, req.body, req.params);
  if (errors.length) {
    return res.status(400).json({ message: errors[0], errors, requestId: req.id });
  }
  return next();
};

module.exports = {
  validateSlotPayload,
  validateSlotCreate: validate("create"),
  validateSlotUpdate: validate("update"),
  validateSlotGenerate: validate("generate"),
  validateSlotId: validate("id"),
};
