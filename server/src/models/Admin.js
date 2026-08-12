const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true }, // stored hashed
  isSuperAdmin: { type: Boolean, default: false },
  twoFactorSecret: { type: String, default: "" },
  twoFactorEnabled: { type: Boolean, default: false },
  loginChallengeHash: { type: String, default: "", select: false },
  loginChallengeExpiresAt: { type: Date, select: false },
  mustChangePassword: { type: Boolean, default: false } // Force password change on first login
}, { timestamps: true });

// Helper method to validate strong password criteria:
// Minimum 8 characters, 1 uppercase, 1 lowercase, 1 digit, 1 special character
adminSchema.statics.validatePasswordStrength = function (password) {
  if (!password || password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter (A-Z).";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter (a-z).";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one digit (0-9).";
  }
  if (!/[!@#$%^&*(),.?":{}|<>\[\]\\/\-_+=~`';]/.test(password)) {
    return "Password must contain at least one special character (!@#$%^&*_-+=~ etc.).";
  }
  return null;
};

// hash password before saving
adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// method to check password on login
adminSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Admin', adminSchema);
