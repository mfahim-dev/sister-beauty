const express = require("express");
const router = express.Router();
const {
  createBooking,
  getBookings,
  updateBooking,
  lookupBookings,
  cancelBookingByClient,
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

router.post("/email-verification/request", emailVerificationLimiter, requestEmailVerification);
router.post("/email-verification/verify", emailVerificationLimiter, verifyEmailCode);
router.post("/", bookingLimiter, createBooking);
router.post("/lookup", lookupLimiter, lookupBookings);
router.post("/cancel-client", bookingLimiter, cancelBookingByClient);
router.get("/", auth, getBookings);
router.put("/:id", auth, updateBooking);

module.exports = router;
