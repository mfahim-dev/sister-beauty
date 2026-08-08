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
const { emailVerificationLimiter } = require("../middleware/rateLimiter");

router.post("/email-verification/request", emailVerificationLimiter, requestEmailVerification);
router.post("/email-verification/verify", emailVerificationLimiter, verifyEmailCode);
router.post("/", createBooking);
router.post("/lookup", lookupBookings);
router.post("/cancel-client", cancelBookingByClient);
router.get("/", auth, getBookings);
router.put("/:id", auth, updateBooking);

module.exports = router;
