const express = require("express");
const router = express.Router();
const {
  createBooking,
  getBookings,
  updateBooking,
} = require("../controllers/bookings");
const auth = require("../middleware/auth");

router.post("/", createBooking);
router.get("/", getBookings);
router.put("/:id", auth, updateBooking);

module.exports = router;
