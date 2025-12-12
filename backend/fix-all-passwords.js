/* eslint-disable */
require('dotenv').config();
const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
const Farmer = require('./models/Farmer');
const Banker = require('./models/Banker');

async function fixAllPasswords() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/agro_credex');
    console.log('✅ Connected to MongoDB\n');

    // Fix Farmers
    console.log('🔍 Checking Farmers...');
    const farmers = await Farmer.find({}).select('+password');
    console.log(`Found ${farmers.length} farmers\n`);

    let farmersFixed = 0;
    for (const farmer of farmers) {
      // Check if password is already hashed (bcrypt hashes start with $2a$ or $2b$)
      const isHashed = farmer.password.startsWith('$2a$') || farmer.password.startsWith('$2b$');
      
      if (!isHashed) {
        console.log(`  ❌ ${farmer.email} - password NOT hashed: "${farmer.password}"`);
        console.log(`     🔧 Hashing password...`);
        
        // Store original password and mark as modified
        const originalPassword = farmer.password;
        farmer.markModified('password');
        farmer.password = originalPassword;
        await farmer.save();
        
        farmersFixed++;
        console.log(`     ✅ Fixed!\n`);
      } else {
        console.log(`  ✅ ${farmer.email} - already hashed`);
      }
    }

    // Fix Bankers
    console.log('\n🔍 Checking Bankers...');
    const bankers = await Banker.find({}).select('+password');
    console.log(`Found ${bankers.length} bankers\n`);

    let bankersFixed = 0;
    for (const banker of bankers) {
      const isHashed = banker.password.startsWith('$2a$') || banker.password.startsWith('$2b$');
      
      if (!isHashed) {
        console.log(`  ❌ ${banker.email} - password NOT hashed: "${banker.password}"`);
        console.log(`     🔧 Hashing password...`);
        
        const originalPassword = banker.password;
        banker.markModified('password');
        banker.password = originalPassword;
        await banker.save();
        
        bankersFixed++;
        console.log(`     ✅ Fixed!\n`);
      } else {
        console.log(`  ✅ ${banker.email} - already hashed`);
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 Summary:');
    console.log(`   Farmers fixed: ${farmersFixed}/${farmers.length}`);
    console.log(`   Bankers fixed: ${bankersFixed}/${bankers.length}`);
    console.log('='.repeat(50));

    if (farmersFixed + bankersFixed > 0) {
      console.log('\n✅ All passwords are now properly hashed!');
    } else {
      console.log('\n✅ All passwords were already hashed!');
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

fixAllPasswords();
