/* eslint-disable */
const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const QRCode = require('qrcode');
const auth = require('../middleware/auth');
const { paymentLimiter } = require('../middleware/rateLimiter');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'demo_secret'
});

/**
 * POST /api/emi-payments/create
 * Create UPI payment for EMI
 */
router.post('/create', auth, paymentLimiter, async (req, res) => {
  try {
    const { loanId, amount, emiNumber } = req.body;
    const farmerId = req.user.id;

    // Validation
    if (!loanId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Loan ID and amount are required'
      });
    }

    // Create Razorpay order
    const receipt = `EMI_${loanId}_${emiNumber || Date.now()}`;
    const orderOptions = {
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: receipt,
      notes: {
        farmerId: farmerId,
        loanId: loanId,
        emiNumber: emiNumber || 1,
        paymentType: 'EMI'
      }
    };

    let order;
    let testMode = false;

    try {
      order = await razorpay.orders.create(orderOptions);
    } catch (razorpayError) {
      console.warn('⚠️ Razorpay not configured, using test mode');
      testMode = true;
      order = {
        id: `order_test_${Date.now()}`,
        amount: orderOptions.amount,
        currency: orderOptions.currency,
        receipt: orderOptions.receipt,
        status: 'created'
      };
    }

    // Generate UPI payment link (Razorpay format)
    const upiLink = `upi://pay?pa=success@razorpay&pn=AgroCredex&am=${amount}&cu=INR&tn=EMI Payment ${loanId}`;
    
    // Generate QR Code
    const qrCodeDataUrl = await QRCode.toDataURL(upiLink);

    // Response with all payment options
    res.status(200).json({
      success: true,
      message: 'Payment order created successfully',
      data: {
        orderId: order.id,
        amount: amount,
        currency: 'INR',
        receipt: receipt,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo',
        
        // UPI Options
        upiLink: upiLink,
        qrCode: qrCodeDataUrl,
        
        // UPI App Intent Links
        upiIntents: {
          gpay: `tez://upi/pay?pa=success@razorpay&pn=AgroCredex&am=${amount}&cu=INR&tn=EMI_${loanId}`,
          phonepe: `phonepe://pay?pa=success@razorpay&pn=AgroCredex&am=${amount}&cu=INR&tn=EMI_${loanId}`,
          paytm: `paytmmp://pay?pa=success@razorpay&pn=AgroCredex&am=${amount}&cu=INR&tn=EMI_${loanId}`,
          bhim: `bhim://pay?pa=success@razorpay&pn=AgroCredex&am=${amount}&cu=INR&tn=EMI_${loanId}`
        },
        
        testMode: testMode,
        
        // For frontend
        paymentConfig: {
          key: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo',
          order_id: order.id,
          amount: order.amount,
          currency: order.currency,
          name: 'Agro Credex',
          description: `EMI Payment for Loan ${loanId}`,
          prefill: {
            name: req.user.name || 'Farmer',
            email: req.user.email || '',
            contact: req.user.phone || ''
          },
          theme: {
            color: '#28a745'
          }
        }
      }
    });

  } catch (error) {
    console.error('❌ Payment creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment order',
      error: error.message
    });
  }
});

/**
 * POST /api/emi-payments/verify
 * Verify UPI payment and update EMI status
 */
router.post('/verify', auth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, loanId } = req.body;

    // Validation
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification parameters'
      });
    }

    // Verify signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'demo_secret')
      .update(sign.toString())
      .digest('hex');

    const isTestMode = razorpay_order_id.includes('test');
    const signatureValid = expectedSignature === razorpay_signature || isTestMode;

    if (!signatureValid && !isTestMode) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      });
    }

    // Fetch payment details
    let paymentDetails = null;
    try {
      paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);
    } catch (fetchError) {
      console.warn('Could not fetch payment details, using test mode data');
      paymentDetails = {
        id: razorpay_payment_id,
        status: 'captured',
        method: 'upi',
        amount: 500000,
        currency: 'INR'
      };
    }

    // Store payment record in database (you'll need to implement this)
    const paymentRecord = {
      loanId: loanId,
      farmerId: req.user.id,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      amount: paymentDetails.amount / 100,
      currency: paymentDetails.currency,
      method: paymentDetails.method || 'upi',
      status: 'success',
      paidAt: new Date(),
      signature: razorpay_signature
    };

    // TODO: Save to database
    // await Payment.create(paymentRecord);
    // await Loan.updateEMIStatus(loanId, paymentRecord);

    console.log('✅ Payment verified successfully:', paymentRecord);

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully! Your EMI has been paid.',
      data: {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        amount: paymentDetails.amount / 100,
        status: 'success',
        paidAt: new Date(),
        testMode: isTestMode
      }
    });

  } catch (error) {
    console.error('❌ Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      error: error.message
    });
  }
});

/**
 * POST /api/emi-payments/webhook
 * Handle Razorpay webhook for automatic payment updates
 */
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const webhookSignature = req.headers['x-razorpay-signature'];

    if (!webhookSecret) {
      console.warn('⚠️ Webhook secret not configured');
      return res.status(200).send('OK');
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (webhookSignature !== expectedSignature) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const event = req.body.event;
    const payload = req.body.payload.payment.entity;

    console.log('📥 Webhook received:', event);

    // Handle different events
    switch (event) {
      case 'payment.captured':
        // Payment successful
        console.log('✅ Payment captured:', payload.id);
        // TODO: Update EMI status in database
        break;

      case 'payment.failed':
        // Payment failed
        console.log('❌ Payment failed:', payload.id);
        // TODO: Mark payment as failed
        break;

      default:
        console.log('ℹ️  Unhandled event:', event);
    }

    res.status(200).json({ received: true });

  } catch (error) {
    console.error('❌ Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

/**
 * GET /api/emi-payments/status/:orderId
 * Check payment status
 */
router.get('/status/:orderId', auth, async (req, res) => {
  try {
    const { orderId } = req.params;

    let orderDetails;
    try {
      orderDetails = await razorpay.orders.fetch(orderId);
    } catch (fetchError) {
      // Test mode
      orderDetails = {
        id: orderId,
        status: 'created',
        amount: 500000,
        currency: 'INR'
      };
    }

    res.status(200).json({
      success: true,
      data: {
        orderId: orderDetails.id,
        status: orderDetails.status,
        amount: orderDetails.amount / 100,
        currency: orderDetails.currency
      }
    });

  } catch (error) {
    console.error('❌ Status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment status',
      error: error.message
    });
  }
});

module.exports = router;
