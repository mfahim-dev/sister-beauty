const mongoose = require("mongoose");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REFERENCE_PATTERN = /^SB-[A-F0-9]{8}$/;
const BOOKING_STATUSES = new Set(["pending", "confirmed", "completed", "no-show", "cancelled"]);

const text = (value) => (typeof value === "string" ? value.trim() : "");

function validatePayload(kind, body = {}, params = {}) {
  const errors = [];

  if (kind === "email-request" || kind === "email-verify") {
    const email = text(body.email).toLowerCase();
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      errors.push("Enter a valid email address.");
    }
    if (kind === "email-verify" && !/^\d{6}$/.test(text(body.code))) {
      errors.push("Enter the six-digit verification code.");
    }
  }

  if (kind === "booking-create") {
    const customerName = text(body.customerName);
    const customerEmail = text(body.customerEmail).toLowerCase();
    const customerPhone = text(body.customerPhone);
    const notes = text(body.notes);

    if (customerName.length < 2 || customerName.length > 100) {
      errors.push("Customer name must be between 2 and 100 characters.");
    }
    if (!EMAIL_PATTERN.test(customerEmail) || customerEmail.length > 254) {
      errors.push("Enter a valid customer email address.");
    }
    if (customerPhone.length < 6 || customerPhone.length > 32) {
      errors.push("Enter a valid customer phone number.");
    }
    if (!mongoose.isObjectIdOrHexString(body.service)) {
      errors.push("Select a valid service.");
    }
    if (!mongoose.isObjectIdOrHexString(body.slot)) {
      errors.push("Select a valid appointment slot.");
    }
    if (!text(body.emailVerificationToken) || text(body.emailVerificationToken).length > 4096) {
      errors.push("Verify the customer email before booking.");
    }
    if (notes.length > 1000) {
      errors.push("Booking notes cannot exceed 1000 characters.");
    }
  }

  if (kind === "booking-reference") {
    const referenceCode = text(body.referenceCode).toUpperCase();
    if (!REFERENCE_PATTERN.test(referenceCode)) {
      errors.push("Enter a valid booking reference such as SB-A1B2C3D4.");
    }
  }

  if (kind === "booking-reschedule") {
    const referenceCode = text(body.referenceCode).toUpperCase();
    if (!REFERENCE_PATTERN.test(referenceCode)) {
      errors.push("Enter a valid booking reference such as SB-A1B2C3D4.");
    }
    if (!mongoose.isObjectIdOrHexString(body.newSlotId)) {
      errors.push("Select a valid new appointment slot.");
    }
  }

  if (kind === "booking-update") {
    if (!mongoose.isObjectIdOrHexString(params.id)) {
      errors.push("Invalid booking identifier.");
    }
    if (!BOOKING_STATUSES.has(body.status)) {
      errors.push("Invalid booking status.");
    }
  }

  return errors;
}

const validate = (kind) => (req, res, next) => {
  const errors = validatePayload(kind, req.body, req.params);
  if (errors.length > 0) {
    return res.status(400).json({ message: errors[0], errors, requestId: req.id });
  }
  return next();
};

module.exports = {
  validatePayload,
  validateEmailRequest: validate("email-request"),
  validateEmailVerification: validate("email-verify"),
  validateBookingCreate: validate("booking-create"),
  validateBookingReference: validate("booking-reference"),
  validateBookingReschedule: validate("booking-reschedule"),
  validateBookingUpdate: validate("booking-update"),
};
