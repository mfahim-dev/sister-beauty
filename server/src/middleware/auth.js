const { jwtSecret } = require('../config/env');
const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No authentication token provided. Access denied.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (decoded.purpose !== 'admin-auth' || !decoded.id || !decoded.username) {
      return res.status(401).json({ message: 'This token is not valid for admin access.' });
    }
    req.admin = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token. Please log in again.' });
  }
}

function requireSuperAdmin(req, res, next) {
  if (!req.admin || !req.admin.isSuperAdmin) {
    return res.status(403).json({ message: 'Forbidden. Super Admin authorization required.' });
  }
  next();
}

module.exports = auth;
module.exports.auth = auth;
module.exports.requireSuperAdmin = requireSuperAdmin;
