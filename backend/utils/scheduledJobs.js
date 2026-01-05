/* eslint-disable */
const cron = require('node-cron');
const LoanApplication = require('../models/LoanApplication');
const Farmer = require('../models/Farmer');
const { sendEMIReminder } = require('../utils/emailService');

// Run daily at 9 AM to send EMI reminders
const scheduleEMIReminders = () => {
  cron.schedule('0 9 * * *', async () => {
    console.log('🔔 Running EMI reminder job...');

    try {
      const today = new Date();
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(today.getDate() + 3);

      // Find loans with EMI due in next 3 days
      const upcomingLoans = await LoanApplication.find({
        status: { $in: ['approved', 'disbursed'] },
        nextEmiDate: {
          $gte: today,
          $lte: threeDaysFromNow
        },
        amountRemaining: { $gt: 0 }
      }).populate('farmerId');

      console.log(`📧 Found ${upcomingLoans.length} loans with upcoming EMIs`);

      for (const loan of upcomingLoans) {
        if (loan.farmerId && loan.farmerId.email) {
          const farmer = loan.farmerId;
          const fullName = `${farmer.firstName} ${farmer.lastName}`;

          await sendEMIReminder(
            farmer.email,
            fullName,
            loan.emiAmount,
            loan.nextEmiDate,
            loan._id
          );

          console.log(`✅ Reminder sent to ${farmer.email}`);
        }
      }

      console.log('✅ EMI reminder job completed');
    } catch (error) {
      console.error('❌ EMI reminder job failed:', error.message);
    }
  });

  console.log('✅ EMI reminder cron job scheduled (daily at 9 AM)');
};

// Run daily at 10 AM to mark overdue loans
const scheduleOverdueCheck = () => {
  cron.schedule('0 10 * * *', async () => {
    console.log('⚠️  Running overdue loan check...');

    try {
      const today = new Date();

      // Find loans with overdue EMIs
      const overdueLoans = await LoanApplication.find({
        status: { $in: ['approved', 'disbursed'] },
        nextEmiDate: { $lt: today },
        amountRemaining: { $gt: 0 }
      });

      console.log(`⚠️  Found ${overdueLoans.length} overdue loans`);

      for (const loan of overdueLoans) {
        loan.missedEMIs = loan.missedEMIs || 0;
        loan.missedEMIs += 1;
        await loan.save();

        // Update farmer's credit score (decrease for missed EMIs)
        if (loan.farmerId) {
          const farmer = await Farmer.findById(loan.farmerId);
          if (farmer && farmer.creditScore > 300) {
            farmer.creditScore -= 5; // Decrease by 5 points
            await farmer.save();
          }
        }
      }

      console.log('✅ Overdue loan check completed');
    } catch (error) {
      console.error('❌ Overdue loan check failed:', error.message);
    }
  });

  console.log('✅ Overdue check cron job scheduled (daily at 10 AM)');
};

// Run weekly on Monday at 8 AM for weekly summary
const scheduleWeeklySummary = () => {
  cron.schedule('0 8 * * 1', async () => {
    console.log('📊 Running weekly summary job...');

    try {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      // Get statistics for the week
      const newLoans = await LoanApplication.countDocuments({
        createdAt: { $gte: oneWeekAgo }
      });

      const approvedLoans = await LoanApplication.countDocuments({
        status: 'approved',
        updatedAt: { $gte: oneWeekAgo }
      });

      const disbursedLoans = await LoanApplication.countDocuments({
        status: 'disbursed',
        updatedAt: { $gte: oneWeekAgo }
      });

      console.log('📊 Weekly Summary:');
      console.log(`   New Applications: ${newLoans}`);
      console.log(`   Approved Loans: ${approvedLoans}`);
      console.log(`   Disbursed Loans: ${disbursedLoans}`);

      // Here you could send this summary via email to admins
      console.log('✅ Weekly summary job completed');
    } catch (error) {
      console.error('❌ Weekly summary job failed:', error.message);
    }
  });

  console.log('✅ Weekly summary cron job scheduled (Mondays at 8 AM)');
};

// Initialize all scheduled jobs
const initializeScheduledJobs = () => {
  console.log('\n⏰ Initializing scheduled jobs...');
  scheduleEMIReminders();
  scheduleOverdueCheck();
  scheduleWeeklySummary();
  console.log('✅ All scheduled jobs initialized\n');
};

module.exports = {
  initializeScheduledJobs,
  scheduleEMIReminders,
  scheduleOverdueCheck,
  scheduleWeeklySummary
};
