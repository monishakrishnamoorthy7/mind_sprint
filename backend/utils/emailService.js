/* eslint-disable */
const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  // For development, use Gmail or Ethereal (testing)
  // For production, use SendGrid, AWS SES, or other service
  
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD // Use App Password for Gmail
      }
    });
  }
  
  // Default: Use test account (Ethereal)
  // In production, configure with real SMTP settings
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER || 'test@ethereal.email',
      pass: process.env.SMTP_PASS || 'testpassword'
    }
  });
};

// Send registration welcome email
const sendWelcomeEmail = async (to, name, userType = 'farmer') => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Agro Credex" <noreply@agrocredex.com>',
      to: to,
      subject: 'Welcome to Agro Credex!',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
            <h2 style="color: #28a745;">Welcome to Agro Credex! 🌾</h2>
            <p>Dear ${name},</p>
            <p>Thank you for registering as a ${userType} with Agro Credex.</p>
            <p>You can now access your dashboard and start ${userType === 'farmer' ? 'applying for loans' : 'managing applications'}.</p>
            <div style="margin: 30px 0; padding: 20px; background: #f8f9fa; border-left: 4px solid #28a745;">
              <p style="margin: 0;"><strong>Your Account Details:</strong></p>
              <p style="margin: 10px 0 0 0;">Email: ${to}</p>
            </div>
            <p>If you have any questions, please don't hesitate to contact our support team.</p>
            <p style="margin-top: 30px;">Best regards,<br><strong>Agro Credex Team</strong></p>
          </div>
        </div>
      `
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    return { success: false, error: error.message };
  }
};

// Send EMI reminder email
const sendEMIReminder = async (to, name, amount, dueDate, loanId) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Agro Credex" <noreply@agrocredex.com>',
      to: to,
      subject: 'EMI Payment Reminder - Agro Credex',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
            <h2 style="color: #dc3545;">EMI Payment Reminder 📅</h2>
            <p>Dear ${name},</p>
            <p>This is a friendly reminder that your EMI payment is due soon.</p>
            <div style="margin: 30px 0; padding: 20px; background: #fff3cd; border-left: 4px solid #ffc107; border-radius: 5px;">
              <p style="margin: 0;"><strong>Payment Details:</strong></p>
              <p style="margin: 10px 0 0 0;">Amount: ₹${amount}</p>
              <p style="margin: 5px 0 0 0;">Due Date: ${new Date(dueDate).toLocaleDateString('en-IN')}</p>
              <p style="margin: 5px 0 0 0;">Loan ID: ${loanId}</p>
            </div>
            <p>Please ensure timely payment to maintain your credit score and avoid late fees.</p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="display: inline-block; margin-top: 20px; padding: 12px 30px; background: #28a745; color: white; text-decoration: none; border-radius: 5px;">Pay Now</a>
            <p style="margin-top: 30px;">Best regards,<br><strong>Agro Credex Team</strong></p>
          </div>
        </div>
      `
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ EMI reminder sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    return { success: false, error: error.message };
  }
};

// Send password reset email
const sendPasswordResetEmail = async (to, name, resetToken) => {
  try {
    const transporter = createTransporter();
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Agro Credex" <noreply@agrocredex.com>',
      to: to,
      subject: 'Password Reset Request - Agro Credex',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
            <h2 style="color: #dc3545;">Password Reset Request 🔐</h2>
            <p>Dear ${name},</p>
            <p>We received a request to reset your password. Click the button below to reset it:</p>
            <a href="${resetUrl}" style="display: inline-block; margin: 20px 0; padding: 12px 30px; background: #dc3545; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
            <p style="color: #666; font-size: 14px;">This link will expire in 1 hour.</p>
            <p style="color: #666; font-size: 14px;">If you didn't request this, please ignore this email.</p>
            <p style="margin-top: 30px;">Best regards,<br><strong>Agro Credex Team</strong></p>
          </div>
        </div>
      `
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    return { success: false, error: error.message };
  }
};

// Send loan status update email
const sendLoanStatusEmail = async (to, name, loanId, status, amount) => {
  try {
    const transporter = createTransporter();
    
    const statusColors = {
      approved: '#28a745',
      rejected: '#dc3545',
      disbursed: '#007bff'
    };
    
    const statusMessages = {
      approved: 'Your loan application has been approved! 🎉',
      rejected: 'Your loan application has been reviewed.',
      disbursed: 'Your loan has been disbursed! 💰'
    };
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Agro Credex" <noreply@agrocredex.com>',
      to: to,
      subject: `Loan Application ${status.toUpperCase()} - Agro Credex`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px;">
            <h2 style="color: ${statusColors[status] || '#333'};">Loan Status Update</h2>
            <p>Dear ${name},</p>
            <p>${statusMessages[status]}</p>
            <div style="margin: 30px 0; padding: 20px; background: #f8f9fa; border-left: 4px solid ${statusColors[status] || '#333'}; border-radius: 5px;">
              <p style="margin: 0;"><strong>Loan Details:</strong></p>
              <p style="margin: 10px 0 0 0;">Loan ID: ${loanId}</p>
              <p style="margin: 5px 0 0 0;">Amount: ₹${amount}</p>
              <p style="margin: 5px 0 0 0;">Status: ${status.toUpperCase()}</p>
            </div>
            ${status === 'approved' ? '<p>The loan amount will be disbursed to your account soon.</p>' : ''}
            ${status === 'disbursed' ? '<p>The loan amount has been credited to your registered bank account.</p>' : ''}
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="display: inline-block; margin-top: 20px; padding: 12px 30px; background: #28a745; color: white; text-decoration: none; border-radius: 5px;">View Dashboard</a>
            <p style="margin-top: 30px;">Best regards,<br><strong>Agro Credex Team</strong></p>
          </div>
        </div>
      `
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Loan status email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendWelcomeEmail,
  sendEMIReminder,
  sendPasswordResetEmail,
  sendLoanStatusEmail
};
