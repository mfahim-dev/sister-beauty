const AuditLog = require('../models/AuditLog');

/**
 * Record an audit log entry in MongoDB
 * @param {Object} param0
 * @param {string} param0.adminUsername - Username of admin performing action
 * @param {string} param0.action - Action enum string
 * @param {string} [param0.details] - Contextual details or target ID
 * @param {Object} [param0.req] - Express request object to extract IP
 */
async function logAudit({ adminUsername, action, details = '', req = null }) {
  try {
    let ipAddress = 'Unknown';
    if (req) {
      ipAddress =
        req.headers['x-forwarded-for'] ||
        req.connection?.remoteAddress ||
        req.socket?.remoteAddress ||
        req.ip ||
        'Unknown';
    }

    await AuditLog.create({
      adminUsername: adminUsername || 'System',
      action,
      details,
      ipAddress,
    });
  } catch (err) {
    console.error('Failed to write audit log:', err.message);
  }
}

module.exports = logAudit;
