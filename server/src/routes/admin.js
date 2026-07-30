const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { registerAdmin, login, changePassword, getAdmins } = require('../controllers/admin');

// Optional auth helper for register: decodes JWT token if present
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return auth(req, res, next);
  }
  next();
};

router.post('/register', optionalAuth, registerAdmin);
router.post('/login', login);
router.put('/change-password', auth, changePassword);
router.get('/list', auth, getAdmins);

module.exports = router;