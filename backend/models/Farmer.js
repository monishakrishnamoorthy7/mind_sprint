/* eslint-disable */
const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');

const farmerSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  password: { type: String, required: true, select: false },
  location: { type: String, required: true },
  agristackId: { type: String, required: true, unique: true },
  primaryCrops: { type: [String], required: true },
  profilePhoto: { type: String, default: null },
  creditScore: { type: Number, default: 500 },
  totalLoansApplied: { type: Number, default: 0 },
  totalLoansApproved: { type: Number, default: 0 },
  totalCreditLimit: { type: Number, default: 0 },
  kycStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  language: { type: String, enum: ['en', 'hi', 'pa', 'ta', 'mr'], default: 'en' },
  emailNotifications: { type: Boolean, default: true },
  smsNotifications: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: null },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  kycDocuments: [{
    name: String,
    type: String,
    url: String,
    uploadedAt: Date
  }]
}, { timestamps: true });

// Hash password before save; use async/await and return a Promise
farmerSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcryptjs.genSalt(10);
  const hash = await bcryptjs.hash(this.password, salt);
  this.password = hash;
});

farmerSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.password);
};

farmerSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('Farmer', farmerSchema);
