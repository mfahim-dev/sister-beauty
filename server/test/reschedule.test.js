const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Booking = require("../src/models/Booking");
const Slot = require("../src/models/Slot");
const { rescheduleBookingByClient } = require("../src/controllers/bookings");

const oldSlotId = new mongoose.Types.ObjectId();
const newSlotId = new mongoose.Types.ObjectId();
const bookingId = new mongoose.Types.ObjectId();
const serviceId = new mongoose.Types.ObjectId();
const farFuture = new Date(`${new Date().getUTCFullYear() + 1}-06-15T00:00:00.000Z`);

function fakeRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

function stub(t, model, method, impl) {
  const original = model[method];
  model[method] = impl;
  t.after(() => { model[method] = original; });
}

test("a reschedule that loses a concurrent race releases its claimed slot", async (t) => {
  const calls = { bookingUpdate: null, released: [] };
  stub(t, Booking, "findOne", async () => ({
    _id: bookingId,
    slot: oldSlotId,
    service: serviceId,
    rescheduleCount: 2,
  }));
  stub(t, Slot, "findById", async () => ({ _id: oldSlotId }));
  stub(t, Slot, "findOneAndUpdate", async () => ({ _id: newSlotId, date: farFuture, startTime: "10:00" }));
  stub(t, Booking, "findOneAndUpdate", async (filter, update) => {
    calls.bookingUpdate = { filter, update };
    return null; // another request already moved this booking
  });
  stub(t, Slot, "findByIdAndUpdate", async (id) => { calls.released.push(String(id)); });

  const res = fakeRes();
  await rescheduleBookingByClient(
    { body: { referenceCode: "SB-A1B2C3D4", newSlotId: String(newSlotId) }, headers: {} },
    res,
  );

  assert.equal(res.statusCode, 409);
  assert.deepEqual(calls.released, [String(newSlotId)]);

  const { filter, update } = calls.bookingUpdate;
  assert.equal(String(filter.slot), String(oldSlotId), "update must be guarded on the slot we read");
  assert.ok(filter.$or.some((clause) => clause.rescheduleCount?.$lt === 3), "update must enforce the limit");
  assert.deepEqual(update.$inc, { rescheduleCount: 1 });
  assert.ok("reminders.twentyFourHourSentAt" in update.$unset, "reminder must be re-armed");
  assert.ok("reminders.twentyFourHourClaimedAt" in update.$unset);
});

test("rescheduling into a slot that has already started today is refused and the slot released", async (t) => {
  const released = [];
  let bookingUpdated = false;
  stub(t, Booking, "findOne", async () => ({ _id: bookingId, slot: oldSlotId, service: serviceId, rescheduleCount: 0 }));
  stub(t, Slot, "findById", async () => ({ _id: oldSlotId }));
  // Today's date in UTC is today or yesterday in Rome; 00:00 has passed either way.
  const todayUtc = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
  stub(t, Slot, "findOneAndUpdate", async () => ({ _id: newSlotId, date: todayUtc, startTime: "00:00" }));
  stub(t, Booking, "findOneAndUpdate", async () => { bookingUpdated = true; return null; });
  stub(t, Slot, "findByIdAndUpdate", async (id) => { released.push(String(id)); });

  const res = fakeRes();
  await rescheduleBookingByClient(
    { body: { referenceCode: "SB-A1B2C3D4", newSlotId: String(newSlotId) }, headers: {} },
    res,
  );

  assert.equal(res.statusCode, 409);
  assert.deepEqual(released, [String(newSlotId)]);
  assert.equal(bookingUpdated, false);
});
