const express = require("express");
const router = express.Router();
const {
  getSlots,
  createSlot,
  updateSlot,
  deleteSlot,
} = require("../controllers/slots");
const auth = require("../middleware/auth");

router.get("/", getSlots);
router.post("/", auth, createSlot);
router.put("/:id", auth, updateSlot);
router.delete("/:id", auth, deleteSlot);

module.exports = router;
