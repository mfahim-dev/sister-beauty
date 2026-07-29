const express = require('express');
const router = express.Router();
const { registerAdmin, login } = require('../controllers/admin');

router.post('/register', registerAdmin);
router.post('/login', login);

module.exports = router;