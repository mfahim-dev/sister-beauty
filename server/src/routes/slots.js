const express = require('express');
const router = express.Router();
const { getSlots, createSlot } = require('../controllers/slots');
const auth = require('../middleware/auth');

router.get('/', getSlots);
router.post('/', auth, createSlot); // now protected — requires a valid admin token

module.exports = router;