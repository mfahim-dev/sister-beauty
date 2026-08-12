const Booking = require("../models/Booking");
const connectDb = require("../config/db");
const { disconnectDb } = require("../config/db");
const env = require("../config/env");
const { sendBookingReminderEmail } = require("../utils/mailer");
const { slotStartUtc } = require("../utils/appointmentTime");

const HOUR_MS = 60 * 60 * 1000;

async function sendDueReminders(now = new Date()) {
  const bookings = await Booking.find({
    status: { $in: ["pending", "confirmed"] },
    "reminders.twentyFourHourSentAt": { $exists: false },
  })
    .populate("service")
    .populate("slot")
    .limit(500);

  let sent = 0;
  let failed = 0;
  for (const booking of bookings) {
    const appointmentStart = slotStartUtc(booking.slot);
    if (!appointmentStart) continue;
    const hoursUntilAppointment = (appointmentStart.getTime() - now.getTime()) / HOUR_MS;
    if (hoursUntilAppointment < 23 || hoursUntilAppointment > 25) continue;

    const staleClaimBefore = new Date(now.getTime() - HOUR_MS);
    const claimed = await Booking.findOneAndUpdate(
      {
        _id: booking._id,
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
      await Booking.updateOne(
        { _id: booking._id },
        {
          $set: { "reminders.twentyFourHourSentAt": new Date() },
          $unset: { "reminders.twentyFourHourClaimedAt": 1 },
        },
      );
      sent += 1;
    } catch (error) {
      failed += 1;
      await Booking.updateOne(
        { _id: booking._id },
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

module.exports = { sendDueReminders };
