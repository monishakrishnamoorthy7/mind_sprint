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
  expectedClosureDate: { type: Date, default: null }
}, { timestamps: true });

loanApplicationSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('LoanApplication').countDocuments();
    this.applicationNumber = `LA-${Date.now()}-${count + 1}`;
  }
  next();
});

module.exports = mongoose.model('LoanApplication', loanApplicationSchema);
