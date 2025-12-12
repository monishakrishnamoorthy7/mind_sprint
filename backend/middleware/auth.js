/* eslint-disable */
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Farmer = require('../models/Farmer');

module.exports = async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (!token || scheme !== 'Bearer') {
      return res.status(401).json({ success: false, message: 'Authorization token required' });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    if (!payload || !payload.id) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    // Only farmers for now
    if (payload.type === 'farmer' && mongoose.connection.readyState === 1) {
      const farmer = await Farmer.findById(payload.id);
      if (!farmer) return res.status(404).json({ success: false, message: 'User not found' });
      req.user = { id: farmer._id.toString(), type: 'farmer' };
    } else {
      req.user = { id: payload.id, type: payload.type };
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Unauthorized', error: err.message });
  }
}
