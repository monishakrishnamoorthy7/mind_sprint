/* eslint-disable */
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Farmer = require('../models/Farmer');
const auth = require('../middleware/auth');
const { authLimiter, registerLimiter } = require('../middleware/rateLimiter');
const { sendWelcomeEmail } = require('../utils/emailService');
const router = express.Router();

// Check if MongoDB is connected
const isMongoConnected = () => mongoose.connection.readyState === 1;

router.post('/register', registerLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, location, agristackId, primaryCrops } = req.body;
    
    console.log('📝 Registration Request:', { firstName, lastName, email, phone, location, agristackId, primaryCrops });
    
    if (!firstName || !lastName || !email || !phone || !password || !location || !agristackId || !primaryCrops) {
      const missing = [];
      if (!firstName) missing.push('firstName');
      if (!lastName) missing.push('lastName');
      if (!email) missing.push('email');
      if (!phone) missing.push('phone');
      if (!password) missing.push('password');
      if (!location) missing.push('location');
      if (!agristackId) missing.push('agristackId');
      if (!primaryCrops) missing.push('primaryCrops');
      console.log('❌ Missing fields:', missing);
      return res.status(400).json({ success: false, message: 'All fields required', missing });
    }

    if (!isMongoConnected()) {
      console.log('❌ MongoDB not connected');
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }

    const existingFarmer = await Farmer.findOne({ $or: [{ email }, { agristackId }] });
    if (existingFarmer) {
      console.log('❌ Farmer already exists:', existingFarmer.email);
      return res.status(400).json({ success: false, message: 'Already registered' });
    }
    const farmer = new Farmer({ firstName, lastName, email, phone, password, location, agristackId, primaryCrops });
    await farmer.save();
    console.log('✅ Farmer registered successfully:', farmer.email);
    
    // Send welcome email
    const fullName = `${farmer.firstName} ${farmer.lastName}`;
    sendWelcomeEmail(farmer.email, fullName, 'farmer').catch(err => 
      console.log('Email send failed:', err.message)
    );
    
    res.status(201).json({ success: true, message: 'Registered successfully', data: farmer });
  } catch (error) {
    console.error('❌ Registration error:', error.message, error.stack);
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

    const farmer = await Farmer.findOne({ email }).select('+password');
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    const isValid = await farmer.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }
    farmer.lastLogin = new Date();
    await farmer.save();
    // Sign JWT token
    const token = jwt.sign({ id: farmer._id, type: 'farmer' }, process.env.JWT_SECRET || 'dev_secret', {
      expiresIn: '7d'
    });
    const safeFarmer = farmer.toJSON();
    res.status(200).json({ success: true, message: 'Login successful', data: safeFarmer, token });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get current farmer profile (requires Auth)
router.get('/me', require('../middleware/auth'), async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }
    const farmer = await Farmer.findById(req.user.id);
    if (!farmer) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: farmer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }
    const farmer = await Farmer.findById(req.params.id);
    if (!farmer) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: farmer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }
    const farmer = await Farmer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!farmer) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, message: 'Updated', data: farmer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ success: false, message: 'Database not connected. Please start MongoDB.' });
    }
    const farmers = await Farmer.find({ isActive: true });
    res.status(200).json({ success: true, count: farmers.length, data: farmers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
