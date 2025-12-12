/* eslint-disable */
const express = require('express');
const mongoose = require('mongoose');
const LoanApplication = require('../models/LoanApplication');
const Farmer = require('../models/Farmer');
const Banker = require('../models/Banker');
const router = express.Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

router.post('/', async (req, res) => {
  try {
    let { farmerId, bankerId, loanAmount, loanPurpose, tenure } = req.body;
    console.log('📝 Loan application received:', { farmerId, bankerId, loanAmount, loanPurpose, tenure });
    
    if (!farmerId || !loanAmount || !loanPurpose || !tenure) {
      console.log('❌ Validation failed - missing fields');
      return res.status(400).json({ success: false, message: 'All fields required' });
    }
    
    if (!isMongoConnected()) {
      return res.status(201).json({ success: true, message: 'Application submitted (Demo Mode)', data: { applicationNumber: `LA-DEMO-${Date.now()}`, ...req.body } });
    }
    
    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({ success: false, message: 'Farmer not found' });
    }
    
    // Auto-assign banker if not provided
    if (!bankerId) {
      const firstBanker = await Banker.findOne();
      if (!firstBanker) {
        return res.status(404).json({ success: false, message: 'No bankers available in system' });
      }
      bankerId = firstBanker._id;
    } else {
      const banker = await Banker.findById(bankerId);
      if (!banker) {
        return res.status(404).json({ success: false, message: 'Banker not found' });
      }
    }
    const loanApplication = new LoanApplication({ farmerId, bankerId, loanAmount, loanPurpose, tenure, creditScore: farmer.creditScore });
    await loanApplication.save();
    farmer.totalLoansApplied += 1;
    await farmer.save();
    banker.totalApplicationsReceived += 1;
    await banker.save();
    const populatedLoan = await loanApplication.populate('farmerId bankerId');
    res.status(201).json({ success: true, message: 'Application submitted', data: populatedLoan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(200).json({ success: true, data: { id: req.params.id, status: 'submitted' } });
    }
    const loanApplication = await LoanApplication.findById(req.params.id).populate('farmerId').populate('bankerId');
    if (!loanApplication) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: loanApplication });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/farmer/:farmerId', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(200).json({ success: true, count: 0, data: [], message: 'Demo Mode' });
    }
    const loanApplications = await LoanApplication.find({ farmerId: req.params.farmerId }).populate('bankerId').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: loanApplications.length, data: loanApplications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/banker/:bankerId', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(200).json({ success: true, count: 0, data: [], message: 'Demo Mode' });
    }
    const loanApplications = await LoanApplication.find({ bankerId: req.params.bankerId }).populate('farmerId').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: loanApplications.length, data: loanApplications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status, approvalRemarks, rejectionReason } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status required' });
    }
    
    if (!isMongoConnected()) {
      return res.status(200).json({ success: true, message: 'Status updated (Demo Mode)', data: { id: req.params.id, status } });
    }
    
    const updateData = { status };
    if (status === 'approved') {
      updateData.approvalDate = new Date();
      if (approvalRemarks) updateData.approvalRemarks = approvalRemarks;
    } else if (status === 'rejected') {
      if (rejectionReason) updateData.rejectionReason = rejectionReason;
    } else if (status === 'disbursed') {
      updateData.disbursementDate = new Date();
    }
    const loanApplication = await LoanApplication.findByIdAndUpdate(req.params.id, updateData, { new: true }).populate('farmerId bankerId');
    if (!loanApplication) return res.status(404).json({ success: false, message: 'Not found' });
    if (status === 'approved') {
      await Farmer.findByIdAndUpdate(loanApplication.farmerId._id, { $inc: { totalLoansApproved: 1 } });
      await Banker.findByIdAndUpdate(loanApplication.bankerId._id, { $inc: { totalApplicationsApproved: 1 } });
    } else if (status === 'rejected') {
      await Banker.findByIdAndUpdate(loanApplication.bankerId._id, { $inc: { totalApplicationsRejected: 1 } });
    }
    res.status(200).json({ success: true, message: 'Updated', data: loanApplication });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(200).json({ success: true, count: 0, data: [], message: 'Demo Mode - No applications' });
    }
    const loanApplications = await LoanApplication.find().populate('farmerId').populate('bankerId').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: loanApplications.length, data: loanApplications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
