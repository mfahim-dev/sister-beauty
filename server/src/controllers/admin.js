const { jwtSecret, adminRecoveryKey } = require('../config/env');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');

// POST register a new admin (First admin created becomes Root Super Admin; subsequent admins can ONLY be added by Root Admin)
exports.registerAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const adminCount = await Admin.countDocuments();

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

    const admin = new Admin({
      username: username.trim(),
      password,
      isSuperAdmin
    });

    await admin.save();
    res.status(201).json({
      message: isSuperAdmin ? 'Root Super Admin created successfully.' : 'New Admin created successfully.',
      username: admin.username,
      isSuperAdmin: admin.isSuperAdmin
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
    if (!admin) return res.status(401).json({ message: 'Invalid username or password.' });

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid username or password.' });

    const token = jwt.sign(
      { id: admin._id, username: admin.username, isSuperAdmin: admin.isSuperAdmin },
      jwtSecret,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      username: admin.username,
      isSuperAdmin: admin.isSuperAdmin
    });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in', error: err.message });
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
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    // Validate strong new password
    const strengthError = Admin.validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    admin.password = newPassword;
    await admin.save();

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

// POST reset password using Master Recovery Key (Forgot Password)
exports.resetPasswordWithRecoveryKey = async (req, res) => {
  try {
    const { username, recoveryKey, newPassword } = req.body;
    if (!username || !recoveryKey || !newPassword) {
      return res.status(400).json({ message: 'Username, recovery key, and new password are required.' });
    }

    if (recoveryKey.trim() !== adminRecoveryKey) {
      return res.status(401).json({ message: 'Invalid Master Security Recovery Key.' });
    }

    const admin = await Admin.findOne({ username: username.trim() });
    if (!admin) {
      return res.status(404).json({ message: 'Admin user not found.' });
    }

    // Validate strong new password
    const strengthError = Admin.validatePasswordStrength(newPassword);
    if (strengthError) {
      return res.status(400).json({ message: strengthError });
    }

    admin.password = newPassword;
    await admin.save();

    res.json({ message: 'Admin password reset successfully. You can now log in with your new password.' });
  } catch (err) {
    res.status(500).json({ message: 'Error resetting admin password', error: err.message });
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
    res.json({ message: `Admin "${admin.username}" deleted successfully.` });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting admin', error: err.message });
  }
};