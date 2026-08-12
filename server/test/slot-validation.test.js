const test = require("node:test");
const assert = require("node:assert/strict");
const { validateSlotPayload } = require("../src/middleware/validateSlotRequest");

test("accepts a recurring six-day studio schedule", () => {
  assert.deepEqual(validateSlotPayload("generate", {
    dateFrom: "2026-08-17",
    dateTo: "2026-09-17",
    daysOfWeek: [1, 2, 3, 4, 5, 6],
    startTime: "09:30",
    endTime: "19:30",
    slotDurationMinutes: 90,
    bufferMinutes: 15,
  }), []);
});

test("rejects reversed hours and schedule ranges over 90 days", () => {
  const errors = validateSlotPayload("generate", {
    dateFrom: "2026-01-01",
    dateTo: "2027-01-01",
    daysOfWeek: [1],
    startTime: "19:30",
    endTime: "09:30",
    slotDurationMinutes: 90,
    bufferMinutes: 15,
  });
  assert.ok(errors.some((error) => error.includes("90 days")));
  assert.ok(errors.some((error) => error.includes("end after")));
});
