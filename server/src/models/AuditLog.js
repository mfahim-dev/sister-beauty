const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  adminUsername: {
    type: String,
    required: true,
    trim: true,
    default: 'System',
  },
  action: {
    type: String,
    required: true,
    enum: [
      'LOGIN_SUCCESS',
      'LOGIN_FAILED',
      'LOGOUT',
      '2FA_VERIFIED',
      'PASSWORD_RESET',
      'PASSWORD_CHANGED',
      'ADMIN_CREATED',
      'ADMIN_DELETED',
      'ADMIN_PASSWORD_RESET',
      'BOOKING_CREATED',
      'BOOKING_RESCHEDULED',
      'BOOKING_STATUS_UPDATED',
      'BOOKING_DELETED',
      'SERVICE_CREATED',
      'SERVICE_UPDATED',
      'SERVICE_DELETED',
      'SLOT_CREATED',
      'SLOT_UPDATED',
      'SLOT_DELETED',
      'SETTINGS_UPDATED',
    ],
  },
  details: {
    type: String,
    default: '',
  },
  ipAddress: {
    type: String,
    default: 'Unknown',
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '90d', // Automatically purge logs after 90 days
  },
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
