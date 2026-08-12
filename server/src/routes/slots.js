const express = require("express");
const router = express.Router();
const {
  getSlots,
  getAdminSlots,
  createSlot,
  generateSlots,
  updateSlot,
  deleteSlot,
} = require("../controllers/slots");
const auth = require("../middleware/auth");
const {
  validateSlotCreate,
  validateSlotUpdate,
  validateSlotGenerate,
  validateSlotId,
} = require("../middleware/validateSlotRequest");

router.get("/", getSlots);
router.get("/admin", auth, getAdminSlots);
router.post("/", auth, validateSlotCreate, createSlot);
router.post("/generate", auth, validateSlotGenerate, generateSlots);
router.put("/:id", auth, validateSlotId, validateSlotUpdate, updateSlot);
router.delete("/:id", auth, validateSlotId, deleteSlot);

module.exports = router;
