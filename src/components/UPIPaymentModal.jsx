import React, { useState } from 'react';
import { Modal, Button, Spinner, Alert, Tabs, Tab } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCreditCard, faQrcode, faMobileAlt, faCheckCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons';

const UPIPaymentModal = ({ show, onHide, loanId, amount, emiNumber, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, processing, success, failed
  const [error, setError] = useState(null);

  // Step 1: Create payment order
  const createPaymentOrder = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/emi-payments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          loanId,
          amount,
          emiNumber
        })
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to create payment');
      }

      setPaymentData(result.data);
      return result.data;

    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Open UPI app (GPay, PhonePe, etc.)
  const openUPIApp = async (appName) => {
    if (!paymentData) {
      const data = await createPaymentOrder();
      if (!data) return;
    }

    const upiLinks = paymentData.upiIntents;
    let link;

    switch (appName) {
      case 'gpay':
        link = upiLinks.gpay;
        break;
      case 'phonepe':
        link = upiLinks.phonepe;
        break;
      case 'paytm':
        link = upiLinks.paytm;
        break;
      case 'bhim':
        link = upiLinks.bhim;
        break;
      default:
        link = paymentData.upiLink;
    }

    // Open UPI app
    window.location.href = link;
    setPaymentStatus('processing');

    // Start polling for payment status
    pollPaymentStatus();
  };

  // Step 3: Open Razorpay checkout
  const openRazorpayCheckout = async () => {
    if (!paymentData) {
      const data = await createPaymentOrder();
      if (!data) return;
    }

    const options = {
      key: paymentData.razorpayKeyId,
      amount: paymentData.amount * 100,
      currency: 'INR',
      name: 'Agro Credex',
      description: `EMI Payment - ₹${amount}`,
      order_id: paymentData.orderId,
      image: 'https://cdn-icons-png.flaticon.com/512/628/628283.png',
      
      handler: async function (response) {
        await verifyPayment(response);
      },

      prefill: {
        name: localStorage.getItem('userName') || '',
        email: localStorage.getItem('email') || '',
        contact: localStorage.getItem('phone') || ''
      },

      theme: {
        color: '#28a745'
      },

      modal: {
        ondismiss: function() {
          setPaymentStatus('idle');
        }
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
    setPaymentStatus('processing');
  };

  // Step 4: Verify payment
  const verifyPayment = async (response) => {
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const verifyResponse = await fetch('http://localhost:5000/api/emi-payments/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id || paymentData.orderId,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
          loanId: loanId
        })
      });

      const result = await verifyResponse.json();

      if (result.success) {
        setPaymentStatus('success');
        setTimeout(() => {
          onSuccess && onSuccess(result.data);
          onHide();
        }, 2000);
      } else {
        throw new Error(result.message);
      }

    } catch (err) {
      setPaymentStatus('failed');
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Poll payment status (for UPI intent flow)
  const pollPaymentStatus = () => {
    const interval = setInterval(async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(
          `http://localhost:5000/api/emi-payments/status/${paymentData.orderId}`,
          {
            headers: { 'Authorization': `Bearer ${token}` }
          }
        );
        const result = await response.json();

        if (result.data.status === 'paid') {
          clearInterval(interval);
          setPaymentStatus('success');
          setTimeout(() => {
            onSuccess && onSuccess(result.data);
            onHide();
          }, 2000);
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 3000); // Poll every 3 seconds

    // Stop polling after 5 minutes
    setTimeout(() => clearInterval(interval), 300000);
  };

  // Reset modal
  const handleClose = () => {
    setPaymentStatus('idle');
    setPaymentData(null);
    setError(null);
    onHide();
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton className="bg-success text-white">
        <Modal.Title>
          <FontAwesomeIcon icon={faCreditCard} className="me-2" />
          Pay EMI - ₹{amount?.toLocaleString()}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {/* Success State */}
        {paymentStatus === 'success' && (
          <Alert variant="success" className="text-center">
            <FontAwesomeIcon icon={faCheckCircle} size="3x" className="mb-3 text-success" />
            <h4>Payment Successful! 🎉</h4>
            <p>Your EMI has been paid successfully.</p>
          </Alert>
        )}

        {/* Failed State */}
        {paymentStatus === 'failed' && (
          <Alert variant="danger" className="text-center">
            <FontAwesomeIcon icon={faTimesCircle} size="3x" className="mb-3 text-danger" />
            <h4>Payment Failed</h4>
            <p>{error || 'Something went wrong. Please try again.'}</p>
            <Button variant="primary" onClick={() => setPaymentStatus('idle')}>
              Try Again
            </Button>
          </Alert>
        )}

        {/* Processing State */}
        {paymentStatus === 'processing' && (
          <Alert variant="info" className="text-center">
            <Spinner animation="border" className="mb-3" />
            <h5>Processing Payment...</h5>
            <p>Please complete the payment in your UPI app</p>
            <small className="text-muted">This window will automatically update</small>
          </Alert>
        )}

        {/* Idle State - Payment Options */}
        {paymentStatus === 'idle' && (
          <>
            {error && (
              <Alert variant="danger" dismissible onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            <Tabs defaultActiveKey="upi" className="mb-3">
              {/* UPI Apps Tab */}
              <Tab eventKey="upi" title={<><FontAwesomeIcon icon={faMobileAlt} /> UPI Apps</>}>
                <div className="text-center mb-3">
                  <p className="text-muted">Pay directly using your favorite UPI app</p>
                </div>

                <div className="d-grid gap-3">
                  <Button
                    variant="outline-primary"
                    size="lg"
                    onClick={() => openUPIApp('gpay')}
                    disabled={loading}
                    className="d-flex align-items-center justify-content-center"
                  >
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" 
                      alt="GPay" 
                      style={{ height: '24px', marginRight: '10px' }}
                    />
                    Pay with Google Pay
                  </Button>

                  <Button
                    variant="outline-primary"
                    size="lg"
                    onClick={() => openUPIApp('phonepe')}
                    disabled={loading}
                    className="d-flex align-items-center justify-content-center"
                  >
                    <img 
                      src="https://www.phonepe.com/webstatic/6.8.0/static/media/phonepe-logo.42efb1a2.svg" 
                      alt="PhonePe" 
                      style={{ height: '24px', marginRight: '10px' }}
                    />
                    Pay with PhonePe
                  </Button>

                  <Button
                    variant="outline-primary"
                    size="lg"
                    onClick={() => openUPIApp('paytm')}
                    disabled={loading}
                    className="d-flex align-items-center justify-content-center"
                  >
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/2/24/Paytm_Logo_%28standalone%29.svg" 
                      alt="Paytm" 
                      style={{ height: '24px', marginRight: '10px' }}
                    />
                    Pay with Paytm
                  </Button>

                  <Button
                    variant="outline-secondary"
                    onClick={() => openUPIApp('bhim')}
                    disabled={loading}
                  >
                    BHIM UPI
                  </Button>
                </div>
              </Tab>

              {/* QR Code Tab */}
              <Tab eventKey="qr" title={<><FontAwesomeIcon icon={faQrcode} /> Scan QR</>}>
                <div className="text-center">
                  {!paymentData ? (
                    <Button 
                      variant="success" 
                      onClick={createPaymentOrder}
                      disabled={loading}
                    >
                      {loading ? <Spinner animation="border" size="sm" /> : 'Generate QR Code'}
                    </Button>
                  ) : (
                    <>
                      <p className="text-muted mb-3">Scan with any UPI app</p>
                      <img 
                        src={paymentData.qrCode} 
                        alt="UPI QR Code" 
                        className="img-fluid border rounded p-3"
                        style={{ maxWidth: '300px' }}
                      />
                      <p className="mt-3">
                        <strong>Amount: ₹{amount}</strong>
                      </p>
                    </>
                  )}
                </div>
              </Tab>

              {/* All Options Tab */}
              <Tab eventKey="all" title="All Options">
                <div className="text-center">
                  <p className="text-muted mb-3">
                    Pay using Cards, Net Banking, Wallets & UPI
                  </p>
                  <Button
                    variant="success"
                    size="lg"
                    onClick={openRazorpayCheckout}
                    disabled={loading}
                    className="px-5"
                  >
                    {loading ? <Spinner animation="border" size="sm" /> : 'Proceed to Pay'}
                  </Button>
                </div>
              </Tab>
            </Tabs>

            <div className="mt-4 p-3 bg-light rounded">
              <small className="text-muted">
                🔒 <strong>100% Secure Payment</strong> - Your payment information is encrypted and secure
              </small>
            </div>
          </>
        )}
      </Modal.Body>

      {paymentStatus === 'idle' && (
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  );
};

export default UPIPaymentModal;
