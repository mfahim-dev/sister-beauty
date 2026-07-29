const { jwtSecret } = require('../config/env');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');

// POST register a new admin (use once to create the first admin, then remove/protect this route)
exports.registerAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;
    const existing = await Admin.findOne({ username });
    if (existing) return res.status(409).json({ message: 'Admin already exists' });

    const admin = new Admin({ username, password });
    await admin.save();
    res.status(201).json({ message: 'Admin created', username: admin.username });
  } catch (err) {
    res.status(400).json({ message: 'Error creating admin', error: err.message });
  }
};

// POST login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: admin._id, username: admin.username }, jwtSecret, { expiresIn: '7d' });
    res.json({ token, username: admin.username });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in', error: err.message });
  }
};