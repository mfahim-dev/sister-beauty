const express = require("express");
const router = express.Router();
const { getServices, createService } = require("../controllers/services");
const auth = require("../middleware/auth");

router.get("/", getServices);
router.post("/", auth, createService); // now protected — requires a valid admin token

module.exports = router;