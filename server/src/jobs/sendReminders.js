const Booking = require("../models/Booking");
const Slot = require("../models/Slot");
const connectDb = require("../config/db");
const { disconnectDb } = require("../config/db");
const env = require("../config/env");
const { sendBookingReminderEmail } = require("../utils/mailer");
const { slotStartUtc } = require("../utils/appointmentTime");

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const WINDOW_START_HOURS = 23;
const WINDOW_END_HOURS = 25;

const utcDayStart = (ms) => {
  const day = new Date(ms);
  day.setUTCHours(0, 0, 0, 0);
  return day;
};

// Slot.date stores the studio (Europe/Rome) calendar day at UTC midnight. Rome is
// ahead of UTC, so a slot's Rome day is its UTC day or the day after. This range is
// a coarse prefilter; the exact 23-25h check happens per booking.
function reminderSlotDateRange(now = new Date()) {
  const nowMs = now.getTime();
  return {
    from: utcDayStart(nowMs + WINDOW_START_HOURS * HOUR_MS),
    to: new Date(utcDayStart(nowMs + WINDOW_END_HOURS * HOUR_MS).getTime() + DAY_MS),
  };
}

async function sendDueReminders(now = new Date()) {
  const { from, to } = reminderSlotDateRange(now);
  const slotIds = await Slot.distinct("_id", { date: { $gte: from, $lte: to } });
  if (slotIds.length === 0) return { checked: 0, sent: 0, failed: 0 };

  const bookings = await Booking.find({
    status: { $in: ["pending", "confirmed"] },
    slot: { $in: slotIds },
    "reminders.twentyFourHourSentAt": { $exists: false },
  })
    .populate("service")
    .populate("slot");

  let sent = 0;
  let failed = 0;
  for (const booking of bookings) {
    const appointmentStart = slotStartUtc(booking.slot);
    if (!appointmentStart) continue;
    const hoursUntilAppointment = (appointmentStart.getTime() - now.getTime()) / HOUR_MS;
    if (hoursUntilAppointment < WINDOW_START_HOURS || hoursUntilAppointment > WINDOW_END_HOURS) continue;

    const staleClaimBefore = new Date(now.getTime() - HOUR_MS);
    const claimed = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
        slot: booking.slot._id,
        status: { $in: ["pending", "confirmed"] },
        "reminders.twentyFourHourSentAt": { $exists: false },
        $or: [
          { "reminders.twentyFourHourClaimedAt": { $exists: false } },
          { "reminders.twentyFourHourClaimedAt": { $lt: staleClaimBefore } },
        ],
      },
      { $set: { "reminders.twentyFourHourClaimedAt": now } },
      { new: true },
    );
    if (!claimed) continue;

    try {
      const result = await sendBookingReminderEmail({
        booking,
        service: booking.service,
        slot: booking.slot,
      });
      if (result?.delivered === false && !result?.development) {
        throw new Error("The mail provider did not confirm delivery.");
      }
      // Only mark sent if our claim still stands. A reschedule clears the claim, so
      // the booking stays eligible for a reminder about its new time.
      await Booking.updateOne(
        { _id: booking._id, "reminders.twentyFourHourClaimedAt": now },
        {
          $set: { "reminders.twentyFourHourSentAt": new Date() },
          $unset: { "reminders.twentyFourHourClaimedAt": 1 },
        },
      );
      sent += 1;
    } catch (error) {
      failed += 1;
      await Booking.updateOne(
        { _id: booking._id, "reminders.twentyFourHourClaimedAt": now },
        { $unset: { "reminders.twentyFourHourClaimedAt": 1 } },
      );
      console.error(`Reminder failed for ${booking.bookingReference}: ${error.message}`);
    }
  }

  return { checked: bookings.length, sent, failed };
}

async function run() {
  env.validate();
  await connectDb();
  const result = await sendDueReminders();
  console.log(`Reminder run complete: ${JSON.stringify(result)}`);
}

if (require.main === module) {
  run()
    .catch((error) => {
      console.error("Reminder job failed:", error);
      process.exitCode = 1;
    })
    .finally(disconnectDb);
}

module.exports = { sendDueReminders, reminderSlotDateRange };
