/* eslint-disable */
require('dotenv').config();
const mongoose = require('mongoose');
const Farmer = require('./models/Farmer');
const bcryptjs = require('bcryptjs');

async function testLogin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agro_credex');
    console.log('✅ Connected to MongoDB\n');

    // Find the farmer
    const email = 'muthu123@gmail.com';
    const farmer = await Farmer.findOne({ email }).select('+password');
    
    if (!farmer) {
      console.log('❌ Farmer not found');
      process.exit(1);
    }

    console.log('✅ Farmer found:', farmer.email);
    console.log('📝 Stored password hash:', farmer.password.substring(0, 30) + '...');
    
    // Test different password possibilities
    const testPasswords = [
      'password123',
      'Password123',
      'muthu123',
      '123456',
      'password',
      'Muthu123'
    ];

    console.log('\n🔍 Testing common passwords:');
    for (const pwd of testPasswords) {
      const isValid = await bcryptjs.compare(pwd, farmer.password);
      console.log(`  ${pwd.padEnd(15)} - ${isValid ? '✅ MATCH!' : '❌'}`);
      if (isValid) {
        console.log(`\n✅✅✅ CORRECT PASSWORD: ${pwd}\n`);
        break;
      }
    }

    // Reset password to properly hashed version
    console.log('\n🔧 Resetting password to "password123" with proper hashing...');
    const newPassword = "password123";
    farmer.password = newPassword;
    await farmer.save();
    console.log('✅ Password updated and properly hashed!');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testLogin();
