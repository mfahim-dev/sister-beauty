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
