/* eslint-disable */
const express = require('express');
const router = express.Router();
const { uploadSingle, uploadMultiple } = require('../middleware/upload');
const auth = require('../middleware/auth');
const Farmer = require('../models/Farmer');
const Banker = require('../models/Banker');

// Upload single file (profile photo)
router.post('/single', auth, uploadSingle, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const fileUrl = `/uploads/${req.body.uploadType === 'profile' ? 'profiles' : 'documents'}/${req.file.filename}`;

    res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        path: fileUrl,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Upload multiple files (documents)
router.post('/multiple', auth, uploadMultiple, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const files = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      path: `/uploads/documents/${file.filename}`,
      mimetype: file.mimetype
    }));

    res.status(200).json({
      success: true,
      message: `${files.length} file(s) uploaded successfully`,
      data: files
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update farmer profile photo
router.post('/farmer/profile-photo', auth, uploadSingle, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const fileUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Update farmer profile with photo URL
    const farmer = await Farmer.findByIdAndUpdate(
      req.user.id,
      { profilePhoto: fileUrl },
      { new: true }
    );

    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Profile photo updated successfully',
      data: {
        profilePhoto: fileUrl,
        farmer
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update banker profile photo
router.post('/banker/profile-photo', auth, uploadSingle, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const fileUrl = `/uploads/profiles/${req.file.filename}`;
    
    // Update banker profile with photo URL
    const banker = await Banker.findByIdAndUpdate(
      req.user.id,
      { profilePhoto: fileUrl },
      { new: true }
    );

    if (!banker) {
      return res.status(404).json({ success: false, message: 'Banker not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Profile photo updated successfully',
      data: {
        profilePhoto: fileUrl,
        banker
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Upload KYC documents for farmers
router.post('/farmer/kyc-documents', auth, uploadMultiple, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const documents = req.files.map(file => ({
      name: file.originalname,
      type: req.body.documentType || 'general',
      url: `/uploads/documents/${file.filename}`,
      uploadedAt: new Date()
    }));

    // Update farmer with KYC documents
    const farmer = await Farmer.findByIdAndUpdate(
      req.user.id,
      { $push: { kycDocuments: { $each: documents } } },
      { new: true }
    );

    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer not found' });
    }

    res.status(200).json({
      success: true,
      message: `${documents.length} KYC document(s) uploaded successfully`,
      data: documents
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
