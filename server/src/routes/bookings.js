const express = require("express");
const router = express.Router();
const {
  createBooking,
  getBookings,
  updateBooking,
  lookupBookings,
  cancelBookingByClient,
  rescheduleBookingByClient,
} = require("../controllers/bookings");
const {
  requestEmailVerification,
  verifyEmailCode,
} = require("../controllers/emailVerification");
const auth = require("../middleware/auth");
const {
  emailVerificationLimiter,
  lookupLimiter,
  bookingLimiter,
} = require("../middleware/rateLimiter");
const {
  validateEmailRequest,
  validateEmailVerification,
  validateBookingCreate,
  validateBookingReference,
  validateBookingReschedule,
  validateBookingUpdate,
} = require("../middleware/validateBookingRequest");

router.post("/email-verification/request", emailVerificationLimiter, validateEmailRequest, requestEmailVerification);
router.post("/email-verification/verify", emailVerificationLimiter, validateEmailVerification, verifyEmailCode);
router.post("/", bookingLimiter, validateBookingCreate, createBooking);
router.post("/lookup", lookupLimiter, validateBookingReference, lookupBookings);
router.post("/cancel-client", bookingLimiter, validateBookingReference, cancelBookingByClient);
router.post("/reschedule-client", bookingLimiter, validateBookingReschedule, rescheduleBookingByClient);
router.get("/", auth, getBookings);
router.put("/:id", auth, validateBookingUpdate, updateBooking);

module.exports = router;
