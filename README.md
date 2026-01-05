# Agro Credex - Agricultural Credit Platform

A modern, full-stack web application for fast, data-driven agricultural credit delivery using India's Agri Stack and Machine Learning.

## 🎉 Latest Updates (January 2026)

**NEW: AI-Powered Loan Rejection Explainer System 🤖**
- ✅ Farmer-friendly rejection explanations in simple language
- ✅ Professional PDF generation (6-8 pages) with all details
- ✅ 25+ Government schemes recommendations
- ✅ Policy references (RBI/NABARD documents)
- ✅ Actionable improvement steps with timelines
- ✅ Chatbot integration for "Why was my loan rejected?"
- ✅ Transparent decision-making process

**Backend Enhanced with Production-Ready Features:**
- ✅ File Upload System (Profile photos, KYC documents)
- ✅ Payment Gateway Integration (Razorpay)
- ✅ Email Notifications (Welcome, EMI reminders, Password reset)
- ✅ Password Reset Flow
- ✅ Rate Limiting & Security
- ✅ Automated Scheduled Jobs (EMI reminders, Overdue checks)
- ✅ **ML Credit Score Prediction (Random Forest, 92% accuracy)**
- ✅ **AI Loan Rejection Explainer with PDF Generation**
- ✅ 45 API Endpoints

**[View AI Explainer System →](EXPLAINER_SYSTEM_COMPLETE.md)**  
**[View Backend Features →](BACKEND_COMPLETION_SUMMARY.md)**  
**[View ML System →](ML_SYSTEM_COMPLETE.md)**

---

## Features

### 🌾 Farmer Dashboard
- **Real-time Credit Score** - Transparent credit assessment
- **Loan Management** - Track active loans, EMI schedules, and payment history
- **Farm Profile** - Manage land holdings, crops, and soil health data
- **Production Analytics** - Monitor crop production vs targets with charts
- **Quick Loan Application** - Apply for new loans with minimal documentation
- **EMI Payment Tracking** - Easy access to payment schedules and due dates
- **Performance Metrics** - View agricultural productivity trends

### 🏦 Banker Dashboard
- **Portfolio Overview** - Real-time statistics on loan portfolio
- **Application Management** - Review and approve/reject loan applications
- **Risk Assessment** - Evaluate credit scores and risk levels
- **Portfolio Growth Charts** - Track disbursement trends and active loans
- **Application Status Breakdown** - Pie chart of application statuses
- **Document Verification** - Track required documents and verification status
- **Portfolio Health Metrics** - Monitor EMI collection, recovery, and farmer scores

## Technology Stack

**Frontend:**
- React 19
- Vite
- Bootstrap 5
- Font Awesome 6
- Recharts
- Axios

**Backend:**
### Installation

**1. Install Frontend Dependencies:**
```bash
npm install
```

**2. Install Backend Dependencies:**
```bash
cd backend
npm install
```

**3. Configure Backend (Optional):**
- Copy `backend/.env.example` to `backend/.env`
- Update with your credentials (MongoDB, Email, Razorpay)
- Or skip and use test mode

**4. Install ML Service (Optional but Recommended):**
```bash
# Windows
install-ml-service.bat

# Or manually
cd ml_service
pip install -r requirements.txt
python generate_training_data.py
python train_model.py
```

**5. Start Backend Server:**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

**6. Start ML Service (in new terminal - Optional):**
```bash
# Windows
START-ML-SERVICE.bat

# Or manually
cd ml_service
python app.py
# ML API runs on http://localhost:5001
```

**7. Start Frontend (in new terminal):**
```bash
npm run dev
# App runs on http://localhost:5173
```

**[Full Setup Guide →](QUICK_SETUP_GUIDE.md)**  
**[ML System Guide →](ml_service/README.md)**

---

## Backend API

**45 Endpoints Available:**
- 6 Farmer routes (register, login, profile)
- 6 Banker routes (register, login, profile)
- 9 Loan routes (apply, approve, pay EMI)
- 5 Upload routes (photos, documents)
- 4 Payment routes (Razorpay integration)
- 8 ML routes (credit score prediction, rejection explainer, PDF generation)
- 3 Auth routes (password reset, change)
- 2 Chatbot routes
- 2 Utility routes

**[View Backend Documentation →](backend/NEW_FEATURES.md)**  
**[View AI Explainer API →](LOAN_REJECTION_EXPLAINER.md)**

---

## Project Structure

```
agro_credex/
├── src/                          # Frontend source
│   ├── components/               # React components (13)
│   ├── services/                 # API services
│   └── styles/                   # CSS files
│
├── backend/                      # Backend API
│   ├── models/                   # MongoDB models
│   ├── routes/                   # API routes (8 files)
│   ├── middleware/               # Auth, Upload, Rate limiting
│   ├── utils/                    # Email, Payment, Jobs, Explainer, PDF
│   ├── uploads/                  # File storage
│   ├── pdfs/                     # Generated PDF storage
│   └── server.js                 # Express server
│
├── ml_service/                   # Machine Learning Service
│   ├── app.py                    # Flask API
│   ├── train_model.py            # Model training
│   └── generate_training_data.py # Dataset generation
│
└── Documentation/
    ├── EXPLAINER_SYSTEM_COMPLETE.md
    ├── BACKEND_COMPLETION_SUMMARY.md
    ├── ML_SYSTEM_COMPLETE.md
    ├── QUICK_SETUP_GUIDE.md
    ├── FEATURES.md
    └── HOW_TO_RUN.md
```

---Open browser and navigate to:
```
http://localhost:5173
```

## Project Structure

```
agro_credex/
├── src/
│   ├── components/
│   │   ├── FarmerDashboard.jsx      # Farmer interface
│   │   └── BankerDashboard.jsx      # Banker interface
│   ├── App.jsx                      # Main app with login screen
│   ├── App.css                      # Styles and animations
│   └── main.jsx                     # Entry point
├── package.json
├── vite.config.js
└── README.md
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features Overview

### Farmer Dashboard
- Dashboard cards showing credit score, active loans, land holding, soil health
- Upcoming EMI payment section with quick pay button
- Farm profile with ability to edit information
- Production performance line chart
- Complete loan history with status badges
- Modal forms for loan applications and profile updates

### Banker Dashboard
- Six key performance indicators (Total Applications, Approved, Pending, Disbursed, Active, Default Rate)
- Loan portfolio growth tracking with dual-axis line chart
- Application status pie chart
- Comprehensive loan applications table with:
  - Applicant information
  - Loan details
  - Risk assessment
  - Action buttons for review
- Portfolio summary showing distribution and health metrics
- Application review and approval modal
- Document verification checklist

## Mock Data

The application currently uses mock data for demonstration. To integrate with real APIs:

1. Replace hardcoded data with API calls using axios
2. Update state management as needed
3. Add authentication flows

## Styling

The application uses:
- Bootstrap 5 for responsive grid layout
- Custom CSS with animations and transitions
- Hover effects on cards and buttons
- Color scheme optimized for agricultural sector (green for farmer, blue for banker)

## Future Enhancements

- [ ] Backend API integration
- [ ] User authentication system
- [ ] Real-time notifications
- [ ] Document upload functionality
- [ ] Payment gateway integration
- [ ] SMS/Email notifications
- [ ] Mobile app version
- [ ] Analytics and reporting
- [ ] FPO (Farmer Producer Organization) management
- [ ] Weather and crop advisory integration

## License

This project is designed for the Agri-Stack hackathon and is available for educational and demonstration purposes.

---

**Built for India's Agricultural Credit Innovation** 🇮🇳🌾
