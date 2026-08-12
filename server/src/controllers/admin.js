const { verify, generateURI, generateSecret } = require('otplib');
const QRCode = require('qrcode');
const { jwtSecret, adminBootstrapKey } = require('../config/env');
const Admin = require('../models/Admin');
const AuditLog = require('../models/AuditLog');
const logAudit = require('../utils/auditLogger');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const createAdminToken = (admin) => jwt.sign(
  { id: admin._id, username: admin.username, isSuperAdmin: admin.isSuperAdmin, purpose: 'admin-auth' },
  jwtSecret,
  { expiresIn: '12h' },
);

const hashLoginChallenge = (tokenId) => crypto
  .createHmac('sha256', jwtSecret)
  .update(tokenId)
  .digest('hex');

const adminLoginPayload = (admin, token) => ({
  token,
  username: admin.username,
  isSuperAdmin: admin.isSuperAdmin,
  mustChangePassword: Boolean(admin.mustChangePassword),
});

// POST register a new admin (First admin created becomes Root Super Admin; subsequent admins can ONLY be added by Root Admin)
exports.registerAdmin = async (req, res) => {
  try {
    const { username, password, bootstrapKey } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const adminCount = await Admin.countDocuments();

    if (adminCount === 0 && (!adminBootstrapKey || bootstrapKey !== adminBootstrapKey)) {
      return res.status(403).json({ message: 'A valid bootstrap key is required to create the root admin.' });
    }

    // If an admin already exists, restrict creation to Super Admin / Root User only
    if (adminCount > 0) {
      if (!req.admin || !req.admin.isSuperAdmin) {
        return res.status(403).json({ message: 'Forbidden: Only the root user / super admin can add a new admin.' });
      }
    }

    const existing = await Admin.findOne({ username: username.trim() });
    if (existing) {
      return res.status(409).json({ message: 'An admin with this username already exists.' });
    }

    // Validate password strength rules
    const strengthError = Admin.validatePasswordStrength(password);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    // First registered admin becomes the Root Super Admin
    const isSuperAdmin = adminCount === 0;

    // Non-root admins created by Super Admin MUST change their password on first login
    const mustChangePassword = !isSuperAdmin;

    const admin = new Admin({
      username: username.trim(),
      password,
      isSuperAdmin,
      mustChangePassword,
    });

    await admin.save();

    await logAudit({
      adminUsername: req.admin ? req.admin.username : admin.username,
      action: 'ADMIN_CREATED',
      details: `Created admin "${admin.username}"`,
      req
    });

    res.status(201).json({
      message: isSuperAdmin ? 'Root Super Admin created successfully.' : 'New Admin created successfully.',
      username: admin.username,
      isSuperAdmin: admin.isSuperAdmin,
      mustChangePassword: admin.mustChangePassword,
    });
  } catch (err) {
    res.status(400).json({ message: 'Error creating admin', error: err.message });
  }
};

// POST login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const admin = await Admin.findOne({ username: username.trim() });
    if (!admin) {
      await logAudit({ adminUsername: username.trim(), action: 'LOGIN_FAILED', details: 'Invalid username', req });
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      await logAudit({ adminUsername: admin.username, action: 'LOGIN_FAILED', details: 'Invalid password', req });
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    if (admin.twoFactorEnabled && admin.twoFactorSecret) {
      const tokenId = crypto.randomUUID();
      admin.loginChallengeHash = hashLoginChallenge(tokenId);
      admin.loginChallengeExpiresAt = new Date(Date.now() + (5 * 60 * 1000));
      await admin.save();
      const challengeToken = jwt.sign(
        { id: admin._id, username: admin.username, purpose: 'admin-login-challenge', jti: tokenId },
        jwtSecret,
        { expiresIn: '5m' },
      );
      return res.json({
        requiresTwoFactor: true,
        challengeToken,
        message: 'Enter the six-digit code from your authenticator app.',
      });
    }

    const token = createAdminToken(admin);

    await logAudit({ adminUsername: admin.username, action: 'LOGIN_SUCCESS', details: 'Admin signed in successfully', req });

    res.json(adminLoginPayload(admin, token));
  } catch (err) {
    res.status(500).json({ message: 'Error logging in', error: err.message });
  }
};

exports.verifyLoginTwoFactor = async (req, res) => {
  try {
    const challengeToken = String(req.body.challengeToken || '');
    const authenticatorCode = String(req.body.authenticatorCode || '').replace(/\s+/g, '');
    if (!challengeToken || !/^\d{6}$/.test(authenticatorCode)) {
      return res.status(400).json({ message: 'Enter the six-digit authenticator code.' });
    }

    let challenge;
    try {
      challenge = jwt.verify(challengeToken, jwtSecret);
    } catch (_error) {
      return res.status(401).json({ message: 'The login verification expired. Sign in again.' });
    }
    if (challenge.purpose !== 'admin-login-challenge' || !challenge.id || !challenge.jti) {
      return res.status(401).json({ message: 'Invalid login verification.' });
    }

    const admin = await Admin.findOne({
      _id: challenge.id,
      loginChallengeHash: hashLoginChallenge(challenge.jti),
      loginChallengeExpiresAt: { $gt: new Date() },
    }).select('+loginChallengeHash +loginChallengeExpiresAt');
    if (!admin || !admin.twoFactorEnabled || !admin.twoFactorSecret) {
      return res.status(401).json({ message: 'The login verification expired. Sign in again.' });
    }

    const result = await verify({ token: authenticatorCode, secret: admin.twoFactorSecret, window: 1 });
    const valid = Boolean(result && (result === true || result.valid === true));
    if (!valid) {
      await logAudit({ adminUsername: admin.username, action: 'LOGIN_FAILED', details: 'Invalid two-factor login code', req });
      return res.status(401).json({ message: 'Invalid authenticator code.' });
    }

    admin.loginChallengeHash = '';
    admin.loginChallengeExpiresAt = undefined;
    await admin.save();
    const token = createAdminToken(admin);
    await logAudit({ adminUsername: admin.username, action: 'LOGIN_SUCCESS', details: 'Admin completed password and authenticator login', req });
    return res.json(adminLoginPayload(admin, token));
  } catch (error) {
    return res.status(500).json({ message: 'Error verifying login code', error: error.message });
  }
};

// PUT forced first-time password setup
exports.firstTimePasswordChange = async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword) {
      return res.status(400).json({ message: 'New password is required.' });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin user account not found.' });
    }

    const strengthError = Admin.validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    admin.password = newPassword;
    admin.mustChangePassword = false;
    await admin.save();

    await logAudit({
      adminUsername: admin.username,
      action: 'PASSWORD_CHANGED',
      details: 'Completed forced first-time password setup',
      req
    });

    res.json({
      success: true,
      message: 'Password set successfully! You can now access your Admin Dashboard.',
      username: admin.username,
      mustChangePassword: false,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error setting initial password', error: err.message });
  }
};

// PUT change password (for logged-in admin)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin account not found.' });
    }

    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      await logAudit({ adminUsername: admin.username, action: 'PASSWORD_CHANGED', details: 'Failed - Current password incorrect', req });
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    // Validate strong new password
    const strengthError = Admin.validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    admin.password = newPassword;
    await admin.save();

    await logAudit({ adminUsername: admin.username, action: 'PASSWORD_CHANGED', details: 'Password updated successfully', req });

    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error changing password', error: err.message });
  }
};

// GET list all admins (Super Admin only)
exports.getAdmins = async (req, res) => {
  try {
    if (!req.admin || !req.admin.isSuperAdmin) {
      return res.status(403).json({ message: 'Forbidden: Only root user / super admin can view all admins.' });
    }

    const admins = await Admin.find({}, 'username isSuperAdmin createdAt').sort({ createdAt: 1 });
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching admins', error: err.message });
  }
};

// POST verify 6-digit TOTP code (Step 1 of Password Reset)
exports.verifyAuthenticatorCode = async (req, res) => {
  try {
    const { username, authenticatorCode } = req.body;
    if (!username || !authenticatorCode) {
      return res.status(400).json({ message: 'Username and 6-digit Authenticator code are required.' });
    }

    const admin = await Admin.findOne({ username: username.trim() });
    if (!admin) {
      return res.status(404).json({ message: 'Admin user account not found.' });
    }

    const cleanCode = String(authenticatorCode).replace(/\s+/g, '');
    if (!admin.twoFactorEnabled || !admin.twoFactorSecret) {
      return res.status(400).json({ message: 'Two-factor recovery is not configured for this account.' });
    }
    const secretToUse = admin.twoFactorSecret;

    let isAuthorized = false;
    try {
      const verifyRes = await verify({ token: cleanCode, secret: secretToUse, window: 2 });
      isAuthorized = Boolean(verifyRes && (verifyRes === true || verifyRes.valid === true));
    } catch (e) {
      isAuthorized = false;
    }

    if (!isAuthorized) {
      return res.status(401).json({
        message: 'Invalid 6-digit Authenticator code. Please check your Authenticator app.'
      });
    }

    // Issue temporary 15-minute reset token
    const resetToken = jwt.sign(
      { id: admin._id, username: admin.username, purpose: 'password-reset' },
      jwtSecret,
      { expiresIn: '15m' }
    );

    res.json({
      success: true,
      resetToken,
      message: '2FA Authenticator code verified! You can now set your new password.'
    });
  } catch (err) {
    res.status(500).json({ message: 'Error verifying 2FA code', error: err.message });
  }
};

// POST reset password using verified resetToken or 6-digit Authenticator Code
exports.resetPasswordWithRecoveryKey = async (req, res) => {
  try {
    const { username, resetToken, authenticatorCode, newPassword } = req.body;
    if (!username || !newPassword) {
      return res.status(400).json({ message: 'Username and new password are required.' });
    }

    const admin = await Admin.findOne({ username: username.trim() });
    if (!admin) {
      return res.status(404).json({ message: 'Admin user account not found.' });
    }

    let isAuthorized = false;

    // 1. Verify via resetToken issued from Step 1
    if (resetToken) {
      try {
        const decoded = jwt.verify(resetToken, jwtSecret);
        if (decoded.username === admin.username && decoded.purpose === 'password-reset') {
          isAuthorized = true;
        }
      } catch (e) {
        isAuthorized = false;
      }
    }

    // 2. Direct 6-digit TOTP verification fallback
    if (!isAuthorized && authenticatorCode) {
      const cleanCode = String(authenticatorCode).replace(/\s+/g, '');
      if (!admin.twoFactorEnabled || !admin.twoFactorSecret) {
        return res.status(400).json({ message: 'Two-factor recovery is not configured for this account.' });
      }
      const secretToUse = admin.twoFactorSecret;
      try {
        const verifyRes = await verify({ token: cleanCode, secret: secretToUse, window: 2 });
        isAuthorized = Boolean(verifyRes && (verifyRes === true || verifyRes.valid === true));
      } catch (e) {
        isAuthorized = false;
      }
    }

    if (!isAuthorized) {
      return res.status(401).json({
        message: 'Verification expired or invalid. Please verify your 6-digit code again.'
      });
    }

    // Validate strong new password
    const strengthError = Admin.validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    admin.password = newPassword;
    await admin.save();

    res.json({ message: 'Admin password reset successfully! You can now log in with your new password.' });
  } catch (err) {
    res.status(500).json({ message: 'Error resetting admin password', error: err.message });
  }
};

// GET 2FA configuration & QR Code Data URI for Authenticator App Pairing
exports.get2FAInfo = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ message: 'Admin account not found.' });

    if (!admin.twoFactorSecret) {
      admin.twoFactorSecret = generateSecret();
      await admin.save();
    }
    const secret = admin.twoFactorSecret;
    const otpauth = generateURI({ secret, label: admin.username, issuer: 'SisterBeautyStudio' });
    const qrCodeDataUrl = await QRCode.toDataURL(otpauth);

    res.json({
      secret,
      qrCodeDataUrl,
      twoFactorEnabled: admin.twoFactorEnabled
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching 2FA details', error: err.message });
  }
};

// POST confirm authenticator pairing with a current code
exports.enableTwoFactor = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    if (!admin || !admin.twoFactorSecret) {
      return res.status(400).json({ message: 'Open the 2FA setup QR before enabling two-factor recovery.' });
    }
    const code = String(req.body.authenticatorCode || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ message: 'Enter the six-digit code from your authenticator app.' });
    }
    const result = await verify({ token: code, secret: admin.twoFactorSecret, window: 1 });
    const valid = Boolean(result && (result === true || result.valid === true));
    if (!valid) return res.status(400).json({ message: 'The authenticator code is invalid.' });

    admin.twoFactorEnabled = true;
    await admin.save();
    await logAudit({ adminUsername: admin.username, action: '2FA_VERIFIED', details: 'Enabled authenticator login and recovery', req });
    return res.json({ message: 'Authenticator login and recovery enabled successfully.', twoFactorEnabled: true });
  } catch (err) {
    return res.status(500).json({ message: 'Error enabling two-factor recovery', error: err.message });
  }
};

// PUT reset password for any admin by Super Admin
exports.resetAdminPasswordBySuperAdmin = async (req, res) => {
  try {
    if (!req.admin || !req.admin.isSuperAdmin) {
      return res.status(403).json({ message: 'Forbidden: Only root user / super admin can reset passwords for other admins.' });
    }

    const { adminId, newPassword } = req.body;
    if (!adminId || !newPassword) {
      return res.status(400).json({ message: 'Admin ID and new password are required.' });
    }

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: 'Admin account not found.' });
    }

    const strengthError = Admin.validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    admin.password = newPassword;
    await admin.save();

    await logAudit({
      adminUsername: req.admin.username,
      action: 'ADMIN_PASSWORD_RESET',
      details: `Super Admin reset password for target admin: ${admin.username}`,
      req
    });

    res.json({ message: `Password for admin "${admin.username}" reset successfully.` });
  } catch (err) {
    res.status(500).json({ message: 'Error resetting password', error: err.message });
  }
};

// DELETE remove an admin by Super Admin
exports.deleteAdminBySuperAdmin = async (req, res) => {
  try {
    if (!req.admin || !req.admin.isSuperAdmin) {
      return res.status(403).json({ message: 'Forbidden: Only root user / super admin can delete admins.' });
    }

    const { id } = req.params;
    if (id === req.admin.id) {
      return res.status(400).json({ message: 'Super admin cannot delete their own account.' });
    }

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin account not found.' });
    }

    if (admin.isSuperAdmin) {
      return res.status(403).json({ message: 'Cannot delete a Root Super Admin account.' });
    }

    await Admin.findByIdAndDelete(id);

    await logAudit({
      adminUsername: req.admin.username,
      action: 'ADMIN_DELETED',
      details: `Super Admin deleted admin user: ${admin.username}`,
      req
    });

    res.json({ message: `Admin "${admin.username}" deleted successfully.` });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting admin', error: err.message });
  }
};

// GET audit logs (protected endpoint for authenticated admins)
exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching audit logs', error: err.message });
  }
};
