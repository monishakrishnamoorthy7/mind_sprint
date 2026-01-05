/* eslint-disable */
const mongoose = require('mongoose');

const loanApplicationSchema = new mongoose.Schema({
  applicationNumber: { type: String, unique: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  bankerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Banker', required: true },
  loanAmount: { type: Number, required: true, min: 1000 },
  loanPurpose: { type: String, enum: ['Crop Production', 'Equipment Purchase', 'Irrigation', 'Other', 'Seeds', 'Fertilizer', 'Equipment', 'Land', 'Machinery', 'Working Capital'], required: true },
  tenure: { type: Number, required: true, min: 1, max: 60 },
  interestRate: { type: Number, default: 7.5 },
  status: { type: String, enum: ['submitted', 'under_review', 'approved', 'rejected', 'disbursed', 'closed'], default: 'submitted' },
  kycStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  creditScore: { type: Number },
  aadharVerified: { type: Boolean, default: false },
  agristackVerified: { type: Boolean, default: false },
  approvalRemarks: { type: String, default: null },
  rejectionReason: { type: String, default: null },
  applicationDate: { type: Date, default: Date.now },
  approvalDate: { type: Date, default: null },
  disbursementDate: { type: Date, default: null },
  expectedClosureDate: { type: Date, default: null },
  emiAmount: { type: Number, default: 0 },
  totalAmountDue: { type: Number, default: 0 },
  amountPaid: { type: Number, default: 0 },
  amountRemaining: { type: Number, default: 0 },
  nextEmiDate: { type: Date, default: null },
  lastPaymentDate: { type: Date, default: null },
  totalEMIs: { type: Number, default: 0 },
  paidEMIs: { type: Number, default: 0 },
  missedEMIs: { type: Number, default: 0 }
}, { timestamps: true });

loanApplicationSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('LoanApplication').countDocuments();
    this.applicationNumber = `LA-${Date.now()}-${count + 1}`;
  }
  
  // Calculate EMI and total amount when loan is approved
  if (this.isModified('status') && this.status === 'approved') {
    const principal = this.loanAmount;
    const rate = this.interestRate / 100 / 12; // Monthly rate
    const tenure = this.tenure;
    
    // EMI Formula: P × r × (1 + r)^n / ((1 + r)^n - 1)
    const emi = principal * rate * Math.pow(1 + rate, tenure) / (Math.pow(1 + rate, tenure) - 1);
    this.emiAmount = Math.round(emi);
    this.totalAmountDue = Math.round(emi * tenure);
    this.amountRemaining = this.totalAmountDue;
    this.totalEMIs = tenure;
    this.paidEMIs = 0;
    
    // Set first EMI date to next month
    const nextEmi = new Date();
    nextEmi.setMonth(nextEmi.getMonth() + 1);
    nextEmi.setDate(15); // 15th of every month
    this.nextEmiDate = nextEmi;
  }
  
  next();
});

// Payment Schema for tracking individual EMI payments
const paymentSchema = new mongoose.Schema({
  loanId: { type: mongoose.Schema.Types.ObjectId, ref: 'LoanApplication', required: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  paymentAmount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['UPI', 'Net Banking', 'Debit Card', 'Credit Card', 'Cash', 'Cheque'], default: 'UPI' },
  transactionId: { type: String, unique: true },
  paymentStatus: { type: String, enum: ['pending', 'success', 'failed'], default: 'success' },
  paymentDate: { type: Date, default: Date.now },
  lateFee: { type: Number, default: 0 },
  remarks: { type: String, default: null }
}, { timestamps: true });

paymentSchema.pre('save', function (next) {
  if (this.isNew && !this.transactionId) {
    this.transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }
  next();
});

module.exports = mongoose.model('LoanApplication', loanApplicationSchema);
module.exports.Payment = mongoose.model('Payment', paymentSchema);
