/* eslint-disable */
const express = require('express');
const router = express.Router();
const { createPaymentOrder, verifyPaymentSignature, fetchPaymentDetails, initiateRefund } = require('../utils/paymentService');
const { paymentLimiter } = require('../middleware/rateLimiter');
const auth = require('../middleware/auth');
const LoanApplication = require('../models/LoanApplication');
const { Payment } = require('../models/LoanApplication');

// Create payment order for EMI
router.post('/create-order', auth, paymentLimiter, async (req, res) => {
  try {
    const { loanId, amount } = req.body;

    if (!loanId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Loan ID and amount are required'
      });
    }

    // Verify loan exists and belongs to user
    const loan = await LoanApplication.findById(loanId);
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }

    if (loan.farmerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Create payment order
    const receipt = `EMI_${loanId}_${Date.now()}`;
    const notes = {
      loanId: loanId,
      farmerId: req.user.id,
      type: 'EMI_PAYMENT'
    };

    const result = await createPaymentOrder(amount, 'INR', receipt, notes);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.error || 'Failed to create payment order'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payment order created',
      data: {
        orderId: result.order.id,
        amount: result.order.amount,
        currency: result.order.currency,
        receipt: result.order.receipt,
        testMode: result.testMode || false,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'test_key'
      }
    });
  } catch (error) {
    console.error('Create payment order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Verify payment and update loan
router.post('/verify-payment', auth, async (req, res) => {
  try {
    const { orderId, paymentId, signature, loanId } = req.body;

    if (!orderId || !paymentId || !signature || !loanId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, Payment ID, Signature, and Loan ID are required'
      });
    }

    // Verify signature
    const verificationResult = verifyPaymentSignature(orderId, paymentId, signature);

    if (!verificationResult.success && !verificationResult.testMode) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    // Fetch payment details
    const paymentDetails = await fetchPaymentDetails(paymentId);

    // Update loan with payment
    const loan = await LoanApplication.findById(loanId);
    if (!loan) {
      return res.status(404).json({ success: false, message: 'Loan not found' });
    }

    const amount = paymentDetails.payment.amount / 100; // Convert from paise to rupees

    // Create payment record
    const payment = new Payment({
      loanId: loan._id,
      farmerId: loan.farmerId,
      amount: amount,
      paymentMethod: paymentDetails.payment.method || 'razorpay',
      transactionId: paymentId,
      paymentDate: new Date(),
      status: 'success',
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature
    });

    await payment.save();

    // Update loan
    loan.amountPaid += amount;
    loan.amountRemaining = loan.totalAmountDue - loan.amountPaid;
    loan.lastPaymentDate = new Date();
    loan.paidEMIs += 1;

    // Calculate next EMI date (15th of next month)
    const nextEmiDate = new Date(loan.nextEmiDate);
    nextEmiDate.setMonth(nextEmiDate.getMonth() + 1);
    loan.nextEmiDate = nextEmiDate;

    // Check if loan is fully paid
    if (loan.amountRemaining <= 0) {
      loan.status = 'closed';
    }

    await loan.save();

    res.status(200).json({
      success: true,
      message: 'Payment verified and recorded successfully',
      data: {
        payment,
        loan: {
          amountPaid: loan.amountPaid,
          amountRemaining: loan.amountRemaining,
          paidEMIs: loan.paidEMIs,
          status: loan.status
        },
        testMode: verificationResult.testMode || false
      }
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get payment details
router.get('/details/:paymentId', auth, async (req, res) => {
  try {
    const { paymentId } = req.params;

    const result = await fetchPaymentDetails(paymentId);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.error || 'Failed to fetch payment details'
      });
    }

    res.status(200).json({
      success: true,
      data: result.payment,
      testMode: result.testMode || false
    });
  } catch (error) {
    console.error('Fetch payment details error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Initiate refund
router.post('/refund', auth, async (req, res) => {
  try {
    const { paymentId, amount, reason } = req.body;

    if (!paymentId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID and amount are required'
      });
    }

    // Only admin or authorized users should be able to refund
    // Add additional authorization logic here

    const result = await initiateRefund(paymentId, amount);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.error || 'Failed to initiate refund'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Refund initiated successfully',
      data: result.refund,
      testMode: result.testMode || false
    });
  } catch (error) {
    console.error('Initiate refund error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
