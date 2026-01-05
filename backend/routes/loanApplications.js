/* eslint-disable */
const express = require('express');
const mongoose = require('mongoose');
const LoanApplication = require('../models/LoanApplication');
const { Payment } = require('../models/LoanApplication');
const Farmer = require('../models/Farmer');
const Banker = require('../models/Banker');
const { sendLoanStatusEmail } = require('../utils/emailService');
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
      
      // Send approval email
      const farmer = loanApplication.farmerId;
      const fullName = `${farmer.firstName} ${farmer.lastName}`;
      sendLoanStatusEmail(farmer.email, fullName, loanApplication._id, 'approved', loanApplication.loanAmount)
        .catch(err => console.log('Email send failed:', err.message));
        
    } else if (status === 'rejected') {
      await Banker.findByIdAndUpdate(loanApplication.bankerId._id, { $inc: { totalApplicationsRejected: 1 } });
      
      // Send rejection email
      const farmer = loanApplication.farmerId;
      const fullName = `${farmer.firstName} ${farmer.lastName}`;
      sendLoanStatusEmail(farmer.email, fullName, loanApplication._id, 'rejected', loanApplication.loanAmount)
        .catch(err => console.log('Email send failed:', err.message));
        
    } else if (status === 'disbursed') {
      // Send disbursement email
      const farmer = loanApplication.farmerId;
      const fullName = `${farmer.firstName} ${farmer.lastName}`;
      sendLoanStatusEmail(farmer.email, fullName, loanApplication._id, 'disbursed', loanApplication.loanAmount)
        .catch(err => console.log('Email send failed:', err.message));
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

// ==================== EMI PAYMENT ENDPOINTS ====================

// Process EMI Payment
router.post('/:loanId/pay', async (req, res) => {
  try {
    const { loanId } = req.params;
    const { paymentAmount, paymentMethod, farmerId } = req.body;
    
    console.log('💳 Payment request:', { loanId, paymentAmount, paymentMethod, farmerId });
    
    if (!paymentAmount || paymentAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Valid payment amount required' });
    }
    
    if (!farmerId) {
      return res.status(400).json({ success: false, message: 'Farmer ID required' });
    }
    
    if (!isMongoConnected()) {
      return res.status(200).json({ 
        success: true, 
        message: 'Payment processed (Demo Mode)', 
        data: { 
          transactionId: `TXN-DEMO-${Date.now()}`,
          paymentAmount,
          paymentMethod: paymentMethod || 'UPI',
          status: 'success'
        } 
      });
    }
    
    const loan = await LoanApplication.findById(loanId);
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }
    
    if (loan.status !== 'disbursed' && loan.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Loan must be disbursed or approved to make payment' });
    }
    
    // Calculate late fee if payment is overdue
    let lateFee = 0;
    if (loan.nextEmiDate && new Date() > loan.nextEmiDate) {
      const daysLate = Math.floor((new Date() - loan.nextEmiDate) / (1000 * 60 * 60 * 24));
      lateFee = Math.min(daysLate * 50, loan.emiAmount * 0.1); // ₹50 per day, max 10% of EMI
    }
    
    // Create payment record
    const payment = new Payment({
      loanId,
      farmerId,
      paymentAmount,
      paymentMethod: paymentMethod || 'UPI',
      paymentStatus: 'success',
      lateFee: Math.round(lateFee)
    });
    
    await payment.save();
    
    // Update loan details
    loan.amountPaid += paymentAmount;
    loan.amountRemaining = loan.totalAmountDue - loan.amountPaid;
    loan.lastPaymentDate = new Date();
    loan.paidEMIs += 1;
    
    // Calculate next EMI date
    if (loan.paidEMIs < loan.totalEMIs) {
      const nextEmi = new Date(loan.nextEmiDate);
      nextEmi.setMonth(nextEmi.getMonth() + 1);
      loan.nextEmiDate = nextEmi;
    } else {
      loan.nextEmiDate = null;
      loan.status = 'closed';
    }
    
    await loan.save();
    
    console.log('✅ Payment processed successfully:', payment.transactionId);
    
    res.status(200).json({ 
      success: true, 
      message: 'Payment processed successfully', 
      data: {
        payment,
        loan: {
          amountPaid: loan.amountPaid,
          amountRemaining: loan.amountRemaining,
          paidEMIs: loan.paidEMIs,
          totalEMIs: loan.totalEMIs,
          nextEmiDate: loan.nextEmiDate,
          status: loan.status
        }
      }
    });
  } catch (error) {
    console.error('❌ Payment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get payment history for a loan
router.get('/:loanId/payments', async (req, res) => {
  try {
    const { loanId } = req.params;
    
    if (!isMongoConnected()) {
      return res.status(200).json({ success: true, count: 0, data: [], message: 'Demo Mode' });
    }
    
    const payments = await Payment.find({ loanId }).sort({ paymentDate: -1 });
    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all payments for a farmer
router.get('/payments/farmer/:farmerId', async (req, res) => {
  try {
    const { farmerId } = req.params;
    
    if (!isMongoConnected()) {
      return res.status(200).json({ success: true, count: 0, data: [], message: 'Demo Mode' });
    }
    
    const payments = await Payment.find({ farmerId })
      .populate('loanId')
      .sort({ paymentDate: -1 });
    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get EMI schedule for a loan
router.get('/:loanId/emi-schedule', async (req, res) => {
  try {
    const { loanId } = req.params;
    
    if (!isMongoConnected()) {
      return res.status(200).json({ success: true, data: [], message: 'Demo Mode' });
    }
    
    const loan = await LoanApplication.findById(loanId);
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }
    
    // Generate EMI schedule
    const schedule = [];
    let balance = loan.totalAmountDue;
    const startDate = loan.disbursementDate || new Date();
    
    for (let i = 1; i <= loan.totalEMIs; i++) {
      const dueDate = new Date(startDate);
      dueDate.setMonth(dueDate.getMonth() + i);
      dueDate.setDate(15);
      
      const principal = loan.emiAmount - (balance * (loan.interestRate / 100 / 12));
      const interest = balance * (loan.interestRate / 100 / 12);
      balance -= principal;
      
      schedule.push({
        emiNumber: i,
        dueDate,
        emiAmount: loan.emiAmount,
        principal: Math.round(principal),
        interest: Math.round(interest),
        balance: Math.round(balance),
        status: i <= loan.paidEMIs ? 'paid' : 'pending'
      });
    }
    
    res.status(200).json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
