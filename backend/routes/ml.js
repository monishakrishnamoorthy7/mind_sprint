/* eslint-disable */
const express = require('express');
const router = express.Router();
const axios = require('axios');
const auth = require('../middleware/auth');
const path = require('path');
const fs = require('fs');
const Farmer = require('../models/Farmer');
const LoanApplication = require('../models/LoanApplication');
const { generateRejectionExplanation, generateChatbotResponse } = require('../utils/loanRejectionExplainer');
const { generateRejectionPDF } = require('../utils/pdfGenerator');

// ML Service URL
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

// Check ML service health
router.get('/health', async (req, res) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/health`, {
      timeout: 5000
    });
    res.json({
      success: true,
      ml_service: response.data
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'ML service unavailable',
      error: error.message
    });
  }
});

// Get model information
router.get('/model-info', async (req, res) => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/model-info`, {
      timeout: 5000
    });
    res.json({
      success: true,
      data: response.data
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Failed to get model info',
      error: error.message
    });
  }
});

// Predict credit score
router.post('/predict', auth, async (req, res) => {
  try {
    const {
      land_size,
      crop_type,
      soil_health_index,
      past_loan_count,
      emi_delay_days,
      average_yield,
      irrigation_type,
      weather_risk_index
    } = req.body;

    // Validate required fields
    if (!land_size || !crop_type || soil_health_index === undefined || 
        past_loan_count === undefined || emi_delay_days === undefined || 
        !average_yield || !irrigation_type || weather_risk_index === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
        required_fields: [
          'land_size', 'crop_type', 'soil_health_index', 'past_loan_count',
          'emi_delay_days', 'average_yield', 'irrigation_type', 'weather_risk_index'
        ]
      });
    }

    // Call ML service
    const response = await axios.post(`${ML_SERVICE_URL}/predict`, {
      land_size: parseFloat(land_size),
      crop_type: String(crop_type),
      soil_health_index: parseFloat(soil_health_index),
      past_loan_count: parseInt(past_loan_count),
      emi_delay_days: parseInt(emi_delay_days),
      average_yield: parseFloat(average_yield),
      irrigation_type: String(irrigation_type),
      weather_risk_index: parseFloat(weather_risk_index)
    }, {
      timeout: 10000
    });

    res.json({
      success: true,
      data: response.data
    });
  } catch (error) {
    console.error('ML prediction error:', error.message);
    
    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        message: 'Prediction failed',
        error: error.response.data
      });
    }
    
    res.status(503).json({
      success: false,
      message: 'ML service unavailable or timeout',
      error: error.message
    });
  }
});

// Batch predict credit scores
router.post('/batch-predict', auth, async (req, res) => {
  try {
    const farmers = req.body;

    if (!Array.isArray(farmers)) {
      return res.status(400).json({
        success: false,
        message: 'Input must be an array of farmer data'
      });
    }

    // Call ML service
    const response = await axios.post(`${ML_SERVICE_URL}/batch-predict`, farmers, {
      timeout: 30000 // Longer timeout for batch
    });

    res.json({
      success: true,
      data: response.data
    });
  } catch (error) {
    console.error('Batch prediction error:', error.message);
    
    res.status(503).json({
      success: false,
      message: 'Batch prediction failed',
      error: error.message
    });
  }
});

// Quick credit score estimate (simplified, no ML call)
router.post('/quick-estimate', auth, async (req, res) => {
  try {
    const {
      land_size,
      past_loan_count,
      emi_delay_days,
      soil_health_index
    } = req.body;

    // Simple rule-based estimate
    let score = 500;
    
    // Land size impact
    score += Math.min(land_size * 2, 40);
    
    // Loan history
    if (past_loan_count <= 3) {
      score += past_loan_count * 20;
    } else {
      score += 60 - (past_loan_count - 3) * 10;
    }
    
    // EMI delays (very negative)
    score -= emi_delay_days * 2;
    
    // Soil health
    score += soil_health_index * 1.5;
    
    // Clip to valid range
    score = Math.max(300, Math.min(850, Math.round(score)));
    
    // Determine risk
    let risk_level, loan_decision;
    if (score >= 700) {
      risk_level = 'Low';
      loan_decision = 'Approved';
    } else if (score >= 600) {
      risk_level = 'Medium';
      loan_decision = 'Manual Review';
    } else {
      risk_level = 'High';
      loan_decision = 'Rejected';
    }

    res.json({
      success: true,
      data: {
        credit_score: score,
        risk_level: risk_level,
        loan_decision: loan_decision,
        method: 'quick_estimate',
        note: 'This is a simplified estimate. Use /predict for accurate ML-based prediction.'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ==========================================
// LOAN REJECTION EXPLANATION & PDF ROUTES
// ==========================================

/**
 * Generate loan rejection explanation
 * POST /api/ml/explain-rejection
 */
router.post('/explain-rejection', auth, async (req, res) => {
  try {
    const { farmerId, loanId, mlResult } = req.body;
    
    if (!farmerId || !loanId || !mlResult) {
      return res.status(400).json({
        success: false,
        message: 'farmerId, loanId, and mlResult are required'
      });
    }
    
    // Fetch farmer details
    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }
    
    // Fetch loan application details
    const loanApplication = await LoanApplication.findById(loanId);
    if (!loanApplication) {
      return res.status(404).json({
        success: false,
        message: 'Loan application not found'
      });
    }
    
    // Generate comprehensive explanation
    const explanation = generateRejectionExplanation(
      {
        name: farmer.name,
        _id: farmer._id,
        phone: farmer.phone,
        village: farmer.village,
        district: farmer.district,
        state: farmer.state
      },
      {
        requestedAmount: loanApplication.loanAmount,
        purpose: loanApplication.purpose,
        appliedDate: loanApplication.createdAt,
        _id: loanApplication._id
      },
      mlResult
    );
    
    res.json({
      success: true,
      data: explanation
    });
    
  } catch (error) {
    console.error('Error generating rejection explanation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate rejection explanation',
      error: error.message
    });
  }
});

/**
 * Generate loan rejection PDF
 * POST /api/ml/generate-rejection-pdf
 */
router.post('/generate-rejection-pdf', auth, async (req, res) => {
  try {
    const { farmerId, loanId, mlResult } = req.body;
    
    if (!farmerId || !loanId || !mlResult) {
      return res.status(400).json({
        success: false,
        message: 'farmerId, loanId, and mlResult are required'
      });
    }
    
    // Fetch farmer details
    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }
    
    // Fetch loan application details
    const loanApplication = await LoanApplication.findById(loanId);
    if (!loanApplication) {
      return res.status(404).json({
        success: false,
        message: 'Loan application not found'
      });
    }
    
    // Generate comprehensive explanation
    const explanation = generateRejectionExplanation(
      {
        name: farmer.name,
        _id: farmer._id,
        phone: farmer.phone,
        village: farmer.village,
        district: farmer.district,
        state: farmer.state
      },
      {
        requestedAmount: loanApplication.loanAmount,
        purpose: loanApplication.purpose,
        appliedDate: loanApplication.createdAt,
        _id: loanApplication._id
      },
      mlResult
    );
    
    // Ensure PDFs directory exists
    const pdfsDir = path.join(__dirname, '../pdfs');
    if (!fs.existsSync(pdfsDir)) {
      fs.mkdirSync(pdfsDir, { recursive: true });
    }
    
    // Generate unique filename
    const filename = `loan_rejection_${farmerId}_${Date.now()}.pdf`;
    const filepath = path.join(pdfsDir, filename);
    
    // Generate PDF
    await generateRejectionPDF(explanation, filepath);
    
    // Send file for download
    res.download(filepath, `Loan_Rejection_Explanation_${farmer.name.replace(/\s+/g, '_')}.pdf`, (err) => {
      if (err) {
        console.error('Error sending PDF:', err);
      }
      
      // Delete file after sending (optional - cleanup)
      setTimeout(() => {
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
      }, 60000); // Delete after 1 minute
    });
    
  } catch (error) {
    console.error('Error generating rejection PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate rejection PDF',
      error: error.message
    });
  }
});

/**
 * Get chatbot response for rejection query
 * POST /api/ml/chatbot-rejection-help
 */
router.post('/chatbot-rejection-help', auth, async (req, res) => {
  try {
    const { farmerId, loanId, mlResult, userQuestion } = req.body;
    
    if (!farmerId || !loanId || !mlResult) {
      return res.status(400).json({
        success: false,
        message: 'farmerId, loanId, and mlResult are required'
      });
    }
    
    // Fetch farmer details
    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }
    
    // Fetch loan application details
    const loanApplication = await LoanApplication.findById(loanId);
    if (!loanApplication) {
      return res.status(404).json({
        success: false,
        message: 'Loan application not found'
      });
    }
    
    // Generate comprehensive explanation
    const explanation = generateRejectionExplanation(
      {
        name: farmer.name,
        _id: farmer._id,
        phone: farmer.phone,
        village: farmer.village,
        district: farmer.district,
        state: farmer.state
      },
      {
        requestedAmount: loanApplication.loanAmount,
        purpose: loanApplication.purpose,
        appliedDate: loanApplication.createdAt,
        _id: loanApplication._id
      },
      mlResult
    );
    
    // Generate chatbot-friendly response
    const chatbotResponse = generateChatbotResponse(explanation);
    
    res.json({
      success: true,
      data: {
        question: userQuestion || "Why was my loan rejected?",
        answer: chatbotResponse,
        fullExplanation: explanation
      }
    });
    
  } catch (error) {
    console.error('Error generating chatbot response:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate chatbot response',
      error: error.message
    });
  }
});

/**
 * Get rejection explanation for a specific loan (convenience endpoint)
 * GET /api/ml/rejection-info/:loanId
 */
router.get('/rejection-info/:loanId', auth, async (req, res) => {
  try {
    const { loanId } = req.params;
    
    // Fetch loan application
    const loanApplication = await LoanApplication.findById(loanId);
    if (!loanApplication) {
      return res.status(404).json({
        success: false,
        message: 'Loan application not found'
      });
    }
    
    // Check if loan was rejected
    if (loanApplication.status !== 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'This loan was not rejected'
      });
    }
    
    // Check if ML result exists in loan application
    if (!loanApplication.mlPrediction || !loanApplication.mlPrediction.risk_factors) {
      return res.status(404).json({
        success: false,
        message: 'ML prediction data not found for this loan'
      });
    }
    
    // Fetch farmer details
    const farmer = await Farmer.findById(loanApplication.farmerId);
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }
    
    // Generate explanation using stored ML result
    const explanation = generateRejectionExplanation(
      {
        name: farmer.name,
        _id: farmer._id,
        phone: farmer.phone,
        village: farmer.village,
        district: farmer.district,
        state: farmer.state
      },
      {
        requestedAmount: loanApplication.loanAmount,
        purpose: loanApplication.purpose,
        appliedDate: loanApplication.createdAt,
        _id: loanApplication._id
      },
      loanApplication.mlPrediction
    );
    
    res.json({
      success: true,
      data: explanation
    });
    
  } catch (error) {
    console.error('Error fetching rejection info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rejection information',
      error: error.message
    });
  }
});

module.exports = router;
