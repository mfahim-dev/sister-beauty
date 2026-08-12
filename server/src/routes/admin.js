const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { loginLimiter, resetLimiter } = require('../middleware/rateLimiter');
const {
  registerAdmin,
  login,
  verifyLoginTwoFactor,
  changePassword,
  getAdmins,
  resetPasswordWithRecoveryKey,
  resetAdminPasswordBySuperAdmin,
  deleteAdminBySuperAdmin,
  get2FAInfo,
  verifyAuthenticatorCode,
  getAuditLogs,
  firstTimePasswordChange,
  enableTwoFactor,
} = require('../controllers/admin');

// Optional auth helper for register: decodes JWT token if present
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return auth(req, res, next);
  }
  next();
};

router.post('/register', optionalAuth, registerAdmin);
router.post('/login', loginLimiter, login);
router.post('/login/verify-2fa', loginLimiter, verifyLoginTwoFactor);
router.post('/verify-totp', loginLimiter, verifyAuthenticatorCode);
router.post('/reset-password', resetLimiter, resetPasswordWithRecoveryKey);
router.get('/2fa-info', auth, get2FAInfo);
router.post('/2fa-enable', auth, enableTwoFactor);
router.get('/audit-logs', auth, getAuditLogs);
router.put('/first-time-password', auth, firstTimePasswordChange);
router.put('/change-password', auth, changePassword);
router.put('/reset-admin-password', auth, resetAdminPasswordBySuperAdmin);
router.delete('/:id', auth, deleteAdminBySuperAdmin);
router.get('/list', auth, getAdmins);

module.exports = router;
