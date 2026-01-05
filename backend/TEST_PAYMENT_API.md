# Backend API Testing Guide - Farmer Dashboard Features

## 🎯 New Features Added

### 1. **Apply for Loan** - Enhanced with EMI Calculation
### 2. **Pay Now** - Complete EMI Payment System

---

## 📋 API Endpoints Reference

### Loan Application Endpoints

#### 1. Apply for Loan
**POST** `/api/loans`

**Request Body:**
```json
{
  "farmerId": "6789abc123def456",
  "bankerId": "optional_banker_id",
  "loanAmount": 50000,
  "loanPurpose": "Seeds",
  "tenure": 12
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Application submitted",
  "data": {
    "_id": "loan_id",
    "applicationNumber": "LA-1735123456-1",
    "farmerId": { ... },
    "bankerId": { ... },
    "loanAmount": 50000,
    "loanPurpose": "Seeds",
    "tenure": 12,
    "status": "submitted",
    "interestRate": 7.5
  }
}
```

#### 2. Get Farmer's Loans
**GET** `/api/loans/farmer/:farmerId`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "loan_id",
      "applicationNumber": "LA-1735123456-1",
      "loanAmount": 50000,
      "status": "approved",
      "emiAmount": 4258,
      "totalAmountDue": 51096,
      "amountPaid": 4258,
      "amountRemaining": 46838,
      "nextEmiDate": "2025-02-15T00:00:00.000Z",
      "paidEMIs": 1,
      "totalEMIs": 12
    }
  ]
}
```

---

### EMI Payment Endpoints

#### 3. Pay Now - Process EMI Payment
**POST** `/api/loans/:loanId/pay`

**Request Body:**
```json
{
  "farmerId": "6789abc123def456",
  "paymentAmount": 5000,
  "paymentMethod": "UPI"
}
```

**Payment Methods:**
- `UPI`
- `Net Banking`
- `Debit Card`
- `Credit Card`
- `Cash`
- `Cheque`

**Response (Success):**
```json
{
  "success": true,
  "message": "Payment processed successfully",
  "data": {
    "payment": {
      "_id": "payment_id",
      "transactionId": "TXN-1735123456-ABC123XYZ",
      "loanId": "loan_id",
      "farmerId": "farmer_id",
      "paymentAmount": 5000,
      "paymentMethod": "UPI",
      "paymentStatus": "success",
      "paymentDate": "2025-01-15T10:30:00.000Z",
      "lateFee": 0
    },
    "loan": {
      "amountPaid": 9258,
      "amountRemaining": 41838,
      "paidEMIs": 2,
      "totalEMIs": 12,
      "nextEmiDate": "2025-03-15T00:00:00.000Z",
      "status": "disbursed"
    }
  }
}
```

#### 4. Get Payment History
**GET** `/api/loans/:loanId/payments`

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "payment_id",
      "transactionId": "TXN-1735123456-ABC123XYZ",
      "paymentAmount": 5000,
      "paymentMethod": "UPI",
      "paymentStatus": "success",
      "paymentDate": "2025-01-15T10:30:00.000Z",
      "lateFee": 0
    }
  ]
}
```

#### 5. Get All Farmer's Payments
**GET** `/api/loans/payments/farmer/:farmerId`

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "payment_id",
      "loanId": { ... },
      "paymentAmount": 5000,
      "transactionId": "TXN-1735123456-ABC123XYZ",
      "paymentDate": "2025-01-15T10:30:00.000Z"
    }
  ]
}
```

#### 6. Get EMI Schedule
**GET** `/api/loans/:loanId/emi-schedule`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "emiNumber": 1,
      "dueDate": "2025-02-15T00:00:00.000Z",
      "emiAmount": 4258,
      "principal": 3945,
      "interest": 313,
      "balance": 46055,
      "status": "paid"
    },
    {
      "emiNumber": 2,
      "dueDate": "2025-03-15T00:00:00.000Z",
      "emiAmount": 4258,
      "principal": 3970,
      "interest": 288,
      "balance": 42085,
      "status": "pending"
    }
  ]
}
```

---

## 🧪 Testing with PowerShell

### Test 1: Apply for Loan
```powershell
$loanData = @{
    farmerId = "YOUR_FARMER_ID"
    loanAmount = 50000
    loanPurpose = "Seeds"
    tenure = 12
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/loans" `
  -Method Post `
  -Body $loanData `
  -ContentType "application/json"
```

### Test 2: Process Payment
```powershell
$paymentData = @{
    farmerId = "YOUR_FARMER_ID"
    paymentAmount = 5000
    paymentMethod = "UPI"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/loans/YOUR_LOAN_ID/pay" `
  -Method Post `
  -Body $paymentData `
  -ContentType "application/json"
```

### Test 3: Get Loan Details
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/loans/farmer/YOUR_FARMER_ID" `
  -Method Get
```

### Test 4: Get Payment History
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/loans/YOUR_LOAN_ID/payments" `
  -Method Get
```

### Test 5: Get EMI Schedule
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/loans/YOUR_LOAN_ID/emi-schedule" `
  -Method Get
```

---

## 📊 How It Works

### Apply for Loan Flow:
1. Farmer submits loan application with amount, purpose, and tenure
2. Backend validates farmer exists
3. Auto-assigns banker if not provided
4. Creates loan application with status "submitted"
5. Updates farmer's total loans applied count

### Loan Approval & EMI Calculation:
When banker approves the loan (status changed to "approved"):
1. Backend calculates EMI using formula: `P × r × (1 + r)^n / ((1 + r)^n - 1)`
2. Sets EMI amount, total amount due, and first EMI date
3. Initializes payment tracking fields

### Pay Now (EMI Payment) Flow:
1. Farmer makes payment with amount and method
2. Backend validates loan status (must be disbursed/approved)
3. Calculates late fee if payment is overdue
4. Creates payment record with unique transaction ID
5. Updates loan: amount paid, remaining amount, paid EMIs count
6. Calculates next EMI date
7. Closes loan if all EMIs are paid

### Late Fee Calculation:
- ₹50 per day overdue
- Maximum 10% of EMI amount
- Automatically added to payment record

---

## 🔐 Frontend Integration Examples

### In React Component:

```javascript
import { submitLoanApplication, processEMIPayment, getFarmerLoanApplications } from '../services/api';

// Apply for Loan
const handleApplyLoan = async () => {
  const loanData = {
    farmerId: localStorage.getItem('farmerId'),
    loanAmount: 50000,
    loanPurpose: 'Seeds',
    tenure: 12
  };
  
  const response = await submitLoanApplication(loanData);
  if (response.success) {
    console.log('Loan applied:', response.data);
  }
};

// Process Payment
const handlePayNow = async (loanId) => {
  const paymentData = {
    farmerId: localStorage.getItem('farmerId'),
    paymentAmount: 5000,
    paymentMethod: 'UPI'
  };
  
  const response = await processEMIPayment(loanId, paymentData);
  if (response.success) {
    console.log('Payment successful:', response.data.payment.transactionId);
  }
};

// Get Active Loans
const loadLoans = async () => {
  const farmerId = localStorage.getItem('farmerId');
  const response = await getFarmerLoanApplications(farmerId);
  if (response.success) {
    console.log('Active loans:', response.data);
  }
};
```

---

## ✅ Features Implemented

### Loan Application:
- ✅ Submit new loan application
- ✅ Auto-assign banker if not specified
- ✅ Track application status
- ✅ Automatic EMI calculation on approval
- ✅ Generate unique application numbers

### EMI Payment System:
- ✅ Process EMI payments
- ✅ Multiple payment methods supported
- ✅ Automatic transaction ID generation
- ✅ Late fee calculation for overdue payments
- ✅ Track payment history
- ✅ Update loan balance automatically
- ✅ Calculate next EMI date
- ✅ Auto-close loan when fully paid

### Payment Tracking:
- ✅ Individual payment records
- ✅ Transaction history
- ✅ EMI schedule generation
- ✅ Payment status tracking
- ✅ Principal and interest breakdown

---

## 🎨 Database Schema Updates

### LoanApplication Model - New Fields:
```javascript
{
  emiAmount: Number,           // Monthly EMI amount
  totalAmountDue: Number,      // Total amount to be repaid
  amountPaid: Number,          // Amount paid so far
  amountRemaining: Number,     // Outstanding amount
  nextEmiDate: Date,           // Next EMI due date
  lastPaymentDate: Date,       // Last payment date
  totalEMIs: Number,           // Total number of EMIs
  paidEMIs: Number,            // Number of EMIs paid
  missedEMIs: Number           // Number of missed EMIs
}
```

### Payment Model (New):
```javascript
{
  loanId: ObjectId,            // Reference to loan
  farmerId: ObjectId,          // Reference to farmer
  paymentAmount: Number,       // Payment amount
  paymentMethod: String,       // Payment method
  transactionId: String,       // Unique transaction ID
  paymentStatus: String,       // success/pending/failed
  paymentDate: Date,           // Payment timestamp
  lateFee: Number,             // Late fee charged
  remarks: String              // Additional notes
}
```

---

## 🚀 Ready to Use!

Both "Apply for Loan" and "Pay Now" features are now fully functional with:
- Complete backend API
- EMI calculation logic
- Payment processing
- Transaction tracking
- Late fee handling
- Payment history
- EMI schedule generation

**Just restart your backend server to apply the changes!**
