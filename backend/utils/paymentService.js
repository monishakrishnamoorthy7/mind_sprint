/* eslint-disable */
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay instance
const initRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    console.warn('⚠️  Razorpay credentials not configured. Payment features will run in test mode.');
    return null;
  }
  
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
};

// Create Razorpay order
const createPaymentOrder = async (amount, currency = 'INR', receipt, notes = {}) => {
  try {
    const razorpay = initRazorpay();
    
    if (!razorpay) {
      // Return mock order for testing
      return {
        success: true,
        testMode: true,
        order: {
          id: `order_test_${Date.now()}`,
          amount: amount * 100, // Razorpay accepts amount in paise
          currency,
          receipt,
          status: 'created'
        }
      };
    }
    
    const options = {
      amount: amount * 100, // Convert to paise
      currency,
      receipt,
      notes
    };
    
    const order = await razorpay.orders.create(options);
    console.log('✅ Payment order created:', order.id);
    
    return {
      success: true,
      order
    };
  } catch (error) {
    console.error('❌ Payment order creation failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

// Verify Razorpay payment signature
const verifyPaymentSignature = (orderId, paymentId, signature) => {
  try {
    if (!process.env.RAZORPAY_KEY_SECRET) {
      // In test mode, accept any signature
      console.log('⚠️  Test mode: Payment signature verification skipped');
      return { success: true, testMode: true };
    }
    
    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');
    
    const isValid = expectedSignature === signature;
    
    if (isValid) {
      console.log('✅ Payment signature verified');
      return { success: true, verified: true };
    } else {
      console.error('❌ Payment signature verification failed');
      return { success: false, verified: false, error: 'Invalid signature' };
    }
  } catch (error) {
    console.error('❌ Signature verification error:', error.message);
    return { success: false, error: error.message };
  }
};

// Fetch payment details
const fetchPaymentDetails = async (paymentId) => {
  try {
    const razorpay = initRazorpay();
    
    if (!razorpay) {
      return {
        success: true,
        testMode: true,
        payment: {
          id: paymentId,
          status: 'captured',
          method: 'upi',
          amount: 0
        }
      };
    }
    
    const payment = await razorpay.payments.fetch(paymentId);
    console.log('✅ Payment details fetched:', paymentId);
    
    return {
      success: true,
      payment
    };
  } catch (error) {
    console.error('❌ Fetch payment details failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

// Initiate refund
const initiateRefund = async (paymentId, amount) => {
  try {
    const razorpay = initRazorpay();
    
    if (!razorpay) {
      return {
        success: true,
        testMode: true,
        refund: {
          id: `rfnd_test_${Date.now()}`,
          payment_id: paymentId,
          amount: amount * 100,
          status: 'processed'
        }
      };
    }
    
    const refund = await razorpay.payments.refund(paymentId, {
      amount: amount * 100 // Amount in paise
    });
    
    console.log('✅ Refund initiated:', refund.id);
    
    return {
      success: true,
      refund
    };
  } catch (error) {
    console.error('❌ Refund initiation failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  createPaymentOrder,
  verifyPaymentSignature,
  fetchPaymentDetails,
  initiateRefund
};
