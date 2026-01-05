/* eslint-disable */
const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');

const bankerSchema = new mongoose.Schema({
  bankName: { type: String, required: true },
  branchName: { type: String, required: true },
  bankCode: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  licenseNumber: { type: String, required: true, unique: true },
  licenseVerified: { type: Boolean, default: false },
  password: { type: String, required: true, select: false },
  profilePhoto: { type: String, default: null },
  totalApplicationsReceived: { type: Number, default: 0 },
  totalApplicationsApproved: { type: Number, default: 0 },
  totalApplicationsRejected: { type: Number, default: 0 },
  totalFundsAllocated: { type: Number, default: 0 },
  totalFundsDisbursed: { type: Number, default: 0 },
  portfolioDefaultRate: { type: Number, default: 0 },
  language: { type: String, enum: ['en', 'hi', 'pa', 'ta', 'mr'], default: 'en' },
  emailNotifications: { type: Boolean, default: true },
  applicationAlerts: { type: Boolean, default: true },
  collectionReminders: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  lastLogin: { type: Date, default: null },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false }
}, { timestamps: true });

// Hash password before save; use async/await and return a Promise
bankerSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcryptjs.genSalt(10);
  const hash = await bcryptjs.hash(this.password, salt);
  this.password = hash;
});

bankerSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.password);
};

bankerSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('Banker', bankerSchema);
