/* eslint-disable */
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Banker = require('../models/Banker');
const auth = require('../middleware/auth');
const { authLimiter, registerLimiter } = require('../middleware/rateLimiter');
const { sendWelcomeEmail } = require('../utils/emailService');
const router = express.Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

router.post('/register', registerLimiter, async (req, res) => {
  try {
    const { bankName, branchName, bankCode, location, firstName, lastName, email, phone, licenseNumber, password } = req.body;
    
    console.log('📝 Banker Registration Request:', { bankName, branchName, bankCode, location, firstName, lastName, email, phone, licenseNumber });
    
    if (!bankName || !branchName || !bankCode || !location || !firstName || !lastName || !email || !phone || !licenseNumber || !password) {
      const missing = [];
      if (!bankName) missing.push('bankName');
      if (!branchName) missing.push('branchName');
      if (!bankCode) missing.push('bankCode');
      if (!location) missing.push('location');
      if (!firstName) missing.push('firstName');
      if (!lastName) missing.push('lastName');
      if (!email) missing.push('email');
      if (!phone) missing.push('phone');
      if (!licenseNumber) missing.push('licenseNumber');
      if (!password) missing.push('password');
      console.log('❌ Missing fields:', missing);
      return res.status(400).json({ success: false, message: 'All fields required', missing });
    }

    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }

    const existingBanker = await Banker.findOne({ $or: [{ email }, { bankCode }, { licenseNumber }] });
    if (existingBanker) {
      console.log('❌ Banker already exists:', existingBanker.email);
      return res.status(400).json({ success: false, message: 'Already registered' });
    }
    const banker = new Banker({ bankName, branchName, bankCode, location, firstName, lastName, email, phone, licenseNumber, password });
    await banker.save();
    console.log('✅ Banker registered successfully:', banker.email);
    
    // Send welcome email
    const fullName = `${banker.firstName} ${banker.lastName}`;
    sendWelcomeEmail(banker.email, fullName, 'banker').catch(err => 
      console.log('Email send failed:', err.message)
    );
    
    res.status(201).json({ success: true, message: 'Registered successfully', data: banker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/login', authLimiter, async (req, res) => {
  try {
    let { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }
    email = String(email).toLowerCase().trim();
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }

    const banker = await Banker.findOne({ email }).select('+password');
    if (!banker) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const isValid = await banker.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }
    banker.lastLogin = new Date();
    await banker.save();
    // Sign JWT token
    const token = jwt.sign({ id: banker._id, type: 'banker' }, process.env.JWT_SECRET || 'dev_secret', {
      expiresIn: '7d'
    });
    const safeBanker = banker.toJSON();
    res.status(200).json({ success: true, message: 'Login successful', data: safeBanker, token });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get current banker profile (requires Auth)
router.get('/me', auth, async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }
    const banker = await Banker.findById(req.user.id);
    if (!banker) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: banker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }
    const banker = await Banker.findById(req.params.id);
    if (!banker) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: banker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }
    const banker = await Banker.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!banker) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, message: 'Updated', data: banker });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }
    const bankers = await Banker.find({ isActive: true });
    res.status(200).json({ success: true, count: bankers.length, data: bankers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
