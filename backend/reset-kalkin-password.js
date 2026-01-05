/* eslint-disable */
require('dotenv').config();
const mongoose = require('mongoose');
const Farmer = require('./models/Farmer');

async function resetPassword() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agro_credex');
    console.log('✅ Connected to MongoDB\n');

    const email = 'kalkin@gmail.com';
    const newPassword = 'password123';

    const farmer = await Farmer.findOne({ email }).select('+password');
    
    if (!farmer) {
      console.log(`❌ Farmer ${email} not found`);
      process.exit(1);
    }

    console.log(`✅ Found farmer: ${farmer.email}`);
    console.log(`🔧 Setting password to: ${newPassword}`);
    
    farmer.password = newPassword;
    await farmer.save();
    
    console.log('✅ Password reset successful!');
    console.log('\n📋 Login credentials:');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${newPassword}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

resetPassword();
