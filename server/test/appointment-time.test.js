const test = require("node:test");
const assert = require("node:assert/strict");
const { slotStartUtc } = require("../src/utils/appointmentTime");

test("converts a winter Rome appointment to UTC", () => {
  const result = slotStartUtc({ date: "2026-01-15", startTime: "10:30" });
  assert.equal(result.toISOString(), "2026-01-15T09:30:00.000Z");
});

test("converts a summer Rome appointment using daylight saving time", () => {
  const result = slotStartUtc({ date: "2026-07-15", startTime: "10:30" });
  assert.equal(result.toISOString(), "2026-07-15T08:30:00.000Z");
});

test("returns null for an invalid slot time", () => {
  assert.equal(slotStartUtc({ date: "invalid", startTime: "soon" }), null);
});

test("accepts the Date objects Mongoose returns for Slot.date", () => {
  const result = slotStartUtc({ date: new Date("2026-01-15T00:00:00.000Z"), startTime: "10:30" });
  assert.equal(result.toISOString(), "2026-01-15T09:30:00.000Z");
  assert.equal(slotStartUtc({ date: new Date("nope"), startTime: "10:30" }), null);
});

test("studio today follows Rome, not UTC, around midnight", () => {
  const { studioTodayAsSlotDate } = require("../src/utils/appointmentTime");
  // 23:30 UTC on 10 Aug is 01:30 on 11 Aug in Rome (CEST).
  assert.equal(studioTodayAsSlotDate(new Date("2026-08-10T23:30:00Z")).toISOString(), "2026-08-11T00:00:00.000Z");
  // 22:30 UTC on 10 Jan is 23:30 on 10 Jan in Rome (CET).
  assert.equal(studioTodayAsSlotDate(new Date("2026-01-10T22:30:00Z")).toISOString(), "2026-01-10T00:00:00.000Z");
});

test("a slot counts as started once its Rome start time has passed", () => {
  const { slotHasNotStarted } = require("../src/utils/appointmentTime");
  const slot = { date: new Date("2026-08-11T00:00:00Z"), startTime: "10:00" }; // 08:00 UTC
  assert.equal(slotHasNotStarted(slot, new Date("2026-08-11T07:59:00Z")), true);
  assert.equal(slotHasNotStarted(slot, new Date("2026-08-11T08:00:00Z")), false);
  assert.equal(slotHasNotStarted({ date: slot.date }, new Date("2026-01-01T00:00:00Z")), false);
});
