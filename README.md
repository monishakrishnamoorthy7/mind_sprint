# Agro Credex - Agricultural Credit Platform

A modern, responsive web application for fast, data-driven agricultural credit delivery using India's Agri Stack.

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

- **Frontend Framework**: React 19
- **Build Tool**: Vite
- **UI Framework**: Bootstrap 5
- **Icons**: Font Awesome 6
- **Charts**: Recharts
- **HTTP Client**: Axios (ready for API integration)

## Installation

1. Navigate to project directory:
```bash
cd agro_credex
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

4. Open browser and navigate to:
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
