const test = require("node:test");
const assert = require("node:assert/strict");
const { validatePayload } = require("../src/middleware/validateBookingRequest");

const validBooking = {
  customerName: "Jane Doe",
  customerEmail: "jane@example.com",
  customerPhone: "+393331234567",
  service: "64b64c08a12f55b9f132c001",
  slot: "64b64c08a12f55b9f132c002",
  emailVerificationToken: "signed-token",
};

test("accepts a complete normalized booking payload", () => {
  assert.deepEqual(validatePayload("booking-create", validBooking), []);
});

test("rejects malformed booking identifiers and oversized customer data", () => {
  const errors = validatePayload("booking-create", {
    ...validBooking,
    customerName: "x".repeat(101),
    customerEmail: "not-an-email",
    service: "bad-id",
  });
  assert.ok(errors.some((error) => error.includes("name")));
  assert.ok(errors.some((error) => error.includes("email")));
  assert.ok(errors.some((error) => error.includes("service")));
});

test("accepts only the private Sister Beauty booking reference format", () => {
  assert.deepEqual(validatePayload("booking-reference", { referenceCode: "sb-a1b2c3d4" }), []);
  assert.notDeepEqual(validatePayload("booking-reference", { referenceCode: "admin" }), []);
});

test("requires a six-digit email verification code", () => {
  assert.deepEqual(validatePayload("email-verify", {
    email: "jane@example.com",
    code: "123456",
  }), []);
  assert.notDeepEqual(validatePayload("email-verify", {
    email: "jane@example.com",
    code: "12345",
  }), []);
});

test("requires a private reference and a valid target slot for rescheduling", () => {
  assert.deepEqual(validatePayload("booking-reschedule", {
    referenceCode: "SB-A1B2C3D4",
    newSlotId: "64b64c08a12f55b9f132c002",
  }), []);
  assert.notDeepEqual(validatePayload("booking-reschedule", {
    referenceCode: "bad-reference",
    newSlotId: "tomorrow",
  }), []);
});
