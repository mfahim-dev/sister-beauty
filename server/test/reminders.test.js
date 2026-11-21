const test = require("node:test");
const assert = require("node:assert/strict");
const { reminderSlotDateRange } = require("../src/jobs/sendReminders");
const { slotStartUtc } = require("../src/utils/appointmentTime");

const HOUR_MS = 60 * 60 * 1000;
const iso = (date) => date.toISOString().slice(0, 10);

// Every slot whose start falls 23-25h from `now` must have a Slot.date inside the range.
function assertWindowCovered(now) {
  const { from, to } = reminderSlotDateRange(now);
  for (let offsetMin = 23 * 60; offsetMin <= 25 * 60; offsetMin += 15) {
    const target = new Date(now.getTime() + offsetMin * 60 * 1000);
    const romeParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Rome",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(target);
    const part = (type) => romeParts.find((p) => p.type === type).value;
    const slot = {
      date: new Date(`${part("year")}-${part("month")}-${part("day")}T00:00:00.000Z`),
      startTime: `${part("hour")}:${part("minute")}`,
    };
    // Within an hour: local times repeated by the October DST change are ambiguous.
    assert.ok(Math.abs(slotStartUtc(slot).getTime() - target.getTime()) <= HOUR_MS);
    assert.ok(
      slot.date >= from && slot.date <= to,
      `slot ${iso(slot.date)} ${slot.startTime} outside ${iso(from)}..${iso(to)} at ${now.toISOString()}`,
    );
  }
}

test("reminder date range covers the 23-25h window around Rome midnight", () => {
  assertWindowCovered(new Date("2026-11-22T22:30:00.000Z"));
  assertWindowCovered(new Date("2026-07-14T21:30:00.000Z"));
  assertWindowCovered(new Date("2026-07-14T23:30:00.000Z"));
});

test("reminder date range covers the window across DST changes", () => {
  assertWindowCovered(new Date("2026-03-28T00:30:00.000Z"));
  assertWindowCovered(new Date("2026-10-24T01:30:00.000Z"));
});

test("reminder date range stays a few days wide so stale bookings are never scanned", () => {
  const { from, to } = reminderSlotDateRange(new Date("2026-11-22T12:00:00.000Z"));
  assert.ok(to.getTime() - from.getTime() <= 3 * 24 * HOUR_MS);
});
