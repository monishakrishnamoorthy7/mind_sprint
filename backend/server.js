/* eslint-disable */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');

const farmerRoutes = require('./routes/farmers');
const bankerRoutes = require('./routes/bankers');
const loanRoutes = require('./routes/loanApplications');
const chatbotRoutes = require('./routes/chatbot');
const uploadRoutes = require('./routes/uploads');
const authRoutes = require('./routes/auth');
const paymentRoutes = require('./routes/payments');
const mlRoutes = require('./routes/ml');

const { apiLimiter, authLimiter, registerLimiter } = require('./middleware/rateLimiter');
const { initializeScheduledJobs } = require('./utils/scheduledJobs');

const app = express();

// Build allowed origins list (supports comma-separated env)
// Build allowed origins: combine env list with common dev ports; if CORS_ORIGIN is "*", allow all
const envOriginsRaw = process.env.CORS_ORIGIN || '';
const allowAll = envOriginsRaw.trim() === '*';
const envOrigins = allowAll ? [] : envOriginsRaw.split(',').filter(Boolean);
const defaultOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'];
const allowedOrigins = allowAll ? [] : Array.from(new Set([...envOrigins, ...defaultOrigins]));

// Connect to MongoDB
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_credex';
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('⚠️  MongoDB Connection Warning:', error.message);
    console.log('⚠️  Backend running without database');
  }
};

connectDB();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(compression());

// CORS configuration
app.use(cors({
  origin: allowAll
    ? true
    : (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Not allowed by CORS'));
      },
  credentials: true
}));

// Body parsers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files (uploaded files)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Apply rate limiter to all API routes
app.use('/api/', apiLimiter);

// Routes
app.use('/api/farmers', farmerRoutes);
app.use('/api/bankers', bankerRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/emi-payments', require('./routes/emi-payments'));
app.use('/api/ml', mlRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Backend is running' });
});

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Agro Credex Backend API',
    version: '2.0.0',
    endpoints: {
      farmers: '/api/farmers',
      bankers: '/api/bankers',
      loans: '/api/loans',
      chatbot: '/api/chatbot',
      uploads: '/api/uploads',
      auth: '/api/auth',
      payments: '/api/payments',
      ml: '/api/ml',
      health: '/health'
    },
    features: [
      'File Upload',
      'Payment Gateway (Razorpay)',
      'Email Notifications',
      'Password Reset',
      'Rate Limiting',
      'Scheduled EMI Reminders',
      'ML Credit Score Prediction'
    ]
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Server error'
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log('🚀 Agro Credex Backend Server Started');
  console.log(`📍 Running on: http://localhost:${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`${'='.repeat(50)}\n`);
  
  // Initialize scheduled jobs (EMI reminders, overdue checks, etc.)
  initializeScheduledJobs();
});

module.exports = app;
