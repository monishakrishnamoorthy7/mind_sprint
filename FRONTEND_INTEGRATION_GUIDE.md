# Frontend Integration Guide - Farmer Dashboard Payment Features

## 🎯 Quick Reference for React Components

### Import Required Functions
```javascript
import {
  submitLoanApplication,
  getFarmerLoanApplications,
  processEMIPayment,
  getLoanPaymentHistory,
  getEMISchedule
} from '../services/api';
```

---

## 1️⃣ Apply for Loan Button

### Example Implementation:
```javascript
const [loanFormData, setLoanFormData] = useState({
  loanAmount: '',
  loanPurpose: 'Seeds',
  tenure: 12
});
const [loading, setLoading] = useState(false);

const handleApplyForLoan = async () => {
  setLoading(true);
  try {
    const farmerId = localStorage.getItem('farmerId');
    
    const loanData = {
      farmerId,
      loanAmount: parseFloat(loanFormData.loanAmount),
      loanPurpose: loanFormData.loanPurpose,
      tenure: parseInt(loanFormData.tenure)
    };
    
    const response = await submitLoanApplication(loanData);
    
    if (response.success) {
      alert(`Loan application submitted! Application No: ${response.data.applicationNumber}`);
      // Refresh loan list
      loadFarmerLoans();
    } else {
      alert(`Error: ${response.message}`);
    }
  } catch (error) {
    console.error('Loan application error:', error);
    alert('Failed to submit loan application');
  } finally {
    setLoading(false);
  }
};
```

### UI Component:
```jsx
<Button 
  variant="primary" 
  onClick={handleApplyForLoan}
  disabled={loading}
>
  {loading ? (
    <>
      <Spinner animation="border" size="sm" /> Submitting...
    </>
  ) : (
    <>
      <i className="fas fa-plus-circle"></i> Apply for Loan
    </>
  )}
</Button>
```

---

## 2️⃣ Pay Now Button

### Example Implementation:
```javascript
const [selectedLoan, setSelectedLoan] = useState(null);
const [paymentAmount, setPaymentAmount] = useState('');
const [paymentMethod, setPaymentMethod] = useState('UPI');

const handlePayNow = async (loan) => {
  setLoading(true);
  try {
    const farmerId = localStorage.getItem('farmerId');
    
    const paymentData = {
      farmerId,
      paymentAmount: parseFloat(paymentAmount) || loan.emiAmount,
      paymentMethod
    };
    
    const response = await processEMIPayment(loan._id, paymentData);
    
    if (response.success) {
      alert(`Payment successful! Transaction ID: ${response.data.payment.transactionId}`);
      console.log('Updated loan details:', response.data.loan);
      // Refresh loan details
      loadFarmerLoans();
    } else {
      alert(`Payment failed: ${response.message}`);
    }
  } catch (error) {
    console.error('Payment error:', error);
    alert('Payment processing failed');
  } finally {
    setLoading(false);
  }
};
```

### UI Component:
```jsx
<Card className="mb-3">
  <Card.Body>
    <h5>Next EMI Due</h5>
    <h3 className="text-primary">₹{activeLoan.emiAmount}</h3>
    <p>Due Date: {new Date(activeLoan.nextEmiDate).toLocaleDateString()}</p>
    
    <Form.Group className="mb-3">
      <Form.Label>Payment Amount</Form.Label>
      <Form.Control
        type="number"
        value={paymentAmount}
        onChange={(e) => setPaymentAmount(e.target.value)}
        placeholder={`₹${activeLoan.emiAmount}`}
      />
    </Form.Group>
    
    <Form.Group className="mb-3">
      <Form.Label>Payment Method</Form.Label>
      <Form.Select
        value={paymentMethod}
        onChange={(e) => setPaymentMethod(e.target.value)}
      >
        <option value="UPI">UPI</option>
        <option value="Net Banking">Net Banking</option>
        <option value="Debit Card">Debit Card</option>
        <option value="Credit Card">Credit Card</option>
      </Form.Select>
    </Form.Group>
    
    <Button 
      variant="success" 
      onClick={() => handlePayNow(activeLoan)}
      className="w-100"
      disabled={loading}
    >
      {loading ? (
        <>
          <Spinner animation="border" size="sm" /> Processing...
        </>
      ) : (
        <>
          <i className="fas fa-credit-card"></i> Pay Now
        </>
      )}
    </Button>
  </Card.Body>
</Card>
```

---

## 3️⃣ Load Active Loans

### Example Implementation:
```javascript
const [activeLoans, setActiveLoans] = useState([]);

const loadFarmerLoans = async () => {
  try {
    const farmerId = localStorage.getItem('farmerId');
    const response = await getFarmerLoanApplications(farmerId);
    
    if (response.success) {
      setActiveLoans(response.data);
      
      // Filter active loan (disbursed or approved)
      const active = response.data.find(
        loan => loan.status === 'disbursed' || loan.status === 'approved'
      );
      setActiveLoan(active);
    }
  } catch (error) {
    console.error('Error loading loans:', error);
  }
};

// Call on component mount
useEffect(() => {
  loadFarmerLoans();
}, []);
```

---

## 4️⃣ Display Loan Details

### Example Component:
```jsx
{activeLoan && (
  <Row className="mt-4">
    <Col md={6}>
      <Card>
        <Card.Body>
          <h5>Loan Summary</h5>
          <Table bordered>
            <tbody>
              <tr>
                <td>Application No</td>
                <td><strong>{activeLoan.applicationNumber}</strong></td>
              </tr>
              <tr>
                <td>Loan Amount</td>
                <td>₹{activeLoan.loanAmount.toLocaleString()}</td>
              </tr>
              <tr>
                <td>EMI Amount</td>
                <td>₹{activeLoan.emiAmount}</td>
              </tr>
              <tr>
                <td>Total Amount Due</td>
                <td>₹{activeLoan.totalAmountDue.toLocaleString()}</td>
              </tr>
              <tr>
                <td>Amount Paid</td>
                <td className="text-success">
                  ₹{activeLoan.amountPaid.toLocaleString()}
                </td>
              </tr>
              <tr>
                <td>Amount Remaining</td>
                <td className="text-danger">
                  ₹{activeLoan.amountRemaining.toLocaleString()}
                </td>
              </tr>
              <tr>
                <td>EMIs Paid</td>
                <td>{activeLoan.paidEMIs} / {activeLoan.totalEMIs}</td>
              </tr>
              <tr>
                <td>Next EMI Date</td>
                <td>
                  {activeLoan.nextEmiDate 
                    ? new Date(activeLoan.nextEmiDate).toLocaleDateString()
                    : 'Loan Closed'}
                </td>
              </tr>
            </tbody>
          </Table>
          
          <ProgressBar 
            now={(activeLoan.paidEMIs / activeLoan.totalEMIs) * 100} 
            label={`${Math.round((activeLoan.paidEMIs / activeLoan.totalEMIs) * 100)}%`}
            variant="success"
          />
        </Card.Body>
      </Card>
    </Col>
  </Row>
)}
```

---

## 5️⃣ Payment History

### Example Implementation:
```javascript
const [paymentHistory, setPaymentHistory] = useState([]);

const loadPaymentHistory = async (loanId) => {
  try {
    const response = await getLoanPaymentHistory(loanId);
    
    if (response.success) {
      setPaymentHistory(response.data);
    }
  } catch (error) {
    console.error('Error loading payment history:', error);
  }
};
```

### UI Component:
```jsx
<Card className="mt-3">
  <Card.Header>
    <h5>Payment History</h5>
  </Card.Header>
  <Card.Body>
    <Table striped bordered hover responsive>
      <thead>
        <tr>
          <th>Date</th>
          <th>Transaction ID</th>
          <th>Amount</th>
          <th>Method</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {paymentHistory.map(payment => (
          <tr key={payment._id}>
            <td>{new Date(payment.paymentDate).toLocaleDateString()}</td>
            <td><code>{payment.transactionId}</code></td>
            <td>₹{payment.paymentAmount.toLocaleString()}</td>
            <td>{payment.paymentMethod}</td>
            <td>
              <Badge bg={payment.paymentStatus === 'success' ? 'success' : 'danger'}>
                {payment.paymentStatus}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  </Card.Body>
</Card>
```

---

## 6️⃣ EMI Schedule

### Example Implementation:
```javascript
const [emiSchedule, setEmiSchedule] = useState([]);

const loadEMISchedule = async (loanId) => {
  try {
    const response = await getEMISchedule(loanId);
    
    if (response.success) {
      setEmiSchedule(response.data);
    }
  } catch (error) {
    console.error('Error loading EMI schedule:', error);
  }
};
```

### UI Component:
```jsx
<Card className="mt-3">
  <Card.Header>
    <h5>EMI Schedule</h5>
  </Card.Header>
  <Card.Body>
    <Table striped bordered hover responsive>
      <thead>
        <tr>
          <th>EMI #</th>
          <th>Due Date</th>
          <th>EMI Amount</th>
          <th>Principal</th>
          <th>Interest</th>
          <th>Balance</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {emiSchedule.map(emi => (
          <tr key={emi.emiNumber} className={emi.status === 'paid' ? 'table-success' : ''}>
            <td>{emi.emiNumber}</td>
            <td>{new Date(emi.dueDate).toLocaleDateString()}</td>
            <td>₹{emi.emiAmount}</td>
            <td>₹{emi.principal}</td>
            <td>₹{emi.interest}</td>
            <td>₹{emi.balance.toLocaleString()}</td>
            <td>
              <Badge bg={emi.status === 'paid' ? 'success' : 'warning'}>
                {emi.status}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  </Card.Body>
</Card>
```

---

## 🎨 Complete Dashboard Component Example

```javascript
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Table, Badge, ProgressBar, Spinner } from 'react-bootstrap';
import {
  submitLoanApplication,
  getFarmerLoanApplications,
  processEMIPayment,
  getLoanPaymentHistory,
  getEMISchedule
} from '../services/api';

const FarmerDashboard = () => {
  const [activeLoans, setActiveLoans] = useState([]);
  const [activeLoan, setActiveLoan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  
  useEffect(() => {
    loadFarmerLoans();
  }, []);
  
  const loadFarmerLoans = async () => {
    const farmerId = localStorage.getItem('farmerId');
    const response = await getFarmerLoanApplications(farmerId);
    
    if (response.success) {
      setActiveLoans(response.data);
      const active = response.data.find(
        loan => loan.status === 'disbursed' || loan.status === 'approved'
      );
      setActiveLoan(active);
    }
  };
  
  const handlePayNow = async () => {
    setLoading(true);
    const farmerId = localStorage.getItem('farmerId');
    
    const paymentData = {
      farmerId,
      paymentAmount: parseFloat(paymentAmount) || activeLoan.emiAmount,
      paymentMethod
    };
    
    const response = await processEMIPayment(activeLoan._id, paymentData);
    
    if (response.success) {
      alert(`Payment successful! Transaction ID: ${response.data.payment.transactionId}`);
      loadFarmerLoans();
    } else {
      alert(`Payment failed: ${response.message}`);
    }
    setLoading(false);
  };
  
  return (
    <Container>
      {activeLoan && (
        <Row>
          <Col md={4}>
            <Card className="text-center">
              <Card.Body>
                <h5>Next EMI Due</h5>
                <h2 className="text-primary">₹{activeLoan.emiAmount}</h2>
                <p>Due: {new Date(activeLoan.nextEmiDate).toLocaleDateString()}</p>
                <ProgressBar 
                  now={(activeLoan.paidEMIs / activeLoan.totalEMIs) * 100}
                  label={`${activeLoan.paidEMIs}/${activeLoan.totalEMIs} EMIs`}
                />
                <Button 
                  variant="success" 
                  className="mt-3 w-100"
                  onClick={handlePayNow}
                  disabled={loading}
                >
                  {loading ? <Spinner size="sm" /> : 'Pay Now'}
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default FarmerDashboard;
```

---

## ✅ API Functions Available

All these functions are already exported from `src/services/api.js`:

1. `submitLoanApplication(loanData)` - Apply for a new loan
2. `getFarmerLoanApplications(farmerId)` - Get farmer's loans
3. `processEMIPayment(loanId, paymentData)` - Process EMI payment
4. `getLoanPaymentHistory(loanId)` - Get payment history
5. `getFarmerPayments(farmerId)` - Get all farmer's payments
6. `getEMISchedule(loanId)` - Get EMI schedule

**All backend logic is ready and running!** 🚀
