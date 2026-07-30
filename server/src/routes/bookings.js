const express = require("express");
const router = express.Router();
const {
  createBooking,
  getBookings,
  updateBooking,
  lookupBookings,
  cancelBookingByClient,
} = require("../controllers/bookings");
const auth = require("../middleware/auth");

router.post("/", createBooking);
router.post("/lookup", lookupBookings);
router.post("/cancel-client", cancelBookingByClient);
router.get("/", getBookings);
router.put("/:id", auth, updateBooking);

module.exports = router;
