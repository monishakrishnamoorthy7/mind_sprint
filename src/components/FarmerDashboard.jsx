import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, ProgressBar, Badge, Table, Modal, Form, Nav, Tabs, Tab, InputGroup, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faLeaf, faCreditCard, faClipboard, faChartLine, faBell, faCog, faSignOutAlt, faDownload, faPlusCircle, faComments, faGlobe } from '@fortawesome/free-solid-svg-icons';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import CreditScoringEngine from './CreditScoringEngine';
import KYCVerification from './KYCVerification';
import FarmProductivityIndex from './FarmProductivityIndex';
import HarvestLinkedRepayment from './HarvestLinkedRepayment';
import AlternativeDataDashboard from './AlternativeDataDashboard';
import VoiceInput from './VoiceInput';
import BackButton from './BackButton';
import { sendChatMessage, submitLoanApplication } from '../services/api';

const FarmerDashboard = ({ onLogout }) => {
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  
  // Initialize chatbot with greeting when opened
  React.useEffect(() => {
    if (showChatbot && chatMessages.length === 0) {
      const greetings = {
        en: 'Hello! I\'m your agricultural credit assistant. How can I help you today?',
        hi: 'नमस्ते! मैं आपका कृषि ऋण सहायक हूं। आज मैं आपकी कैसे मदद कर सकता हूं?',
        pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਖੇਤੀ ਕਰਜ਼ਾ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?',
        ta: 'வணக்கம்! நான் உங்கள் விவசாய கடன் உதவியாளர். இன்று நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?',
        mr: 'नमस्कार! मी तुमचा शेती कर्ज सहाय்यक आहे. आज मी तुम्हाला कशी मदत करू शकतो?'
      };
      setChatMessages([{ id: 1, sender: 'bot', text: greetings[currentLanguage] || greetings.en }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showChatbot, currentLanguage]);
  const [loanForm, setLoanForm] = useState({
    loanAmount: '',
    purpose: '',
    tenure: ''
  });
  const [loanSubmitting, setLoanSubmitting] = useState(false);
  const [loanSubmitMessage, setLoanSubmitMessage] = useState(null);
  const notifications = [
    { id: 1, message: 'Your EMI of ₹5000 is due on 2025-01-15', type: 'warning', date: '2025-01-10' },
    { id: 2, message: 'Soil health card updated with latest NPK values', type: 'info', date: '2025-01-09' },
    { id: 3, message: 'New loan offer: ₹2L at 7.5% for equipment purchase', type: 'success', date: '2025-01-08' },
    { id: 4, message: 'Rainfall forecast: 45mm expected next week', type: 'info', date: '2025-01-07' },
  ];

  const handleLoanSubmit = async () => {
    setLoanSubmitting(true);
    setLoanSubmitMessage(null);
    
    try {
      // Get farmer ID from localStorage
      const farmerId = localStorage.getItem('farmerId');
      
      if (!farmerId) {
        setLoanSubmitMessage({ type: 'danger', text: 'Please log in to submit loan application' });
        setLoanSubmitting(false);
        return;
      }
      
      // Validate form fields
      if (!loanForm.loanAmount || loanForm.loanAmount <= 0) {
        setLoanSubmitMessage({ type: 'warning', text: 'Please enter a valid loan amount' });
        setLoanSubmitting(false);
        return;
      }
      
      if (!loanForm.purpose || loanForm.purpose === 'Select Purpose') {
        setLoanSubmitMessage({ type: 'warning', text: 'Please select a purpose' });
        setLoanSubmitting(false);
        return;
      }
      
      if (!loanForm.tenure || loanForm.tenure <= 0) {
        setLoanSubmitMessage({ type: 'warning', text: 'Please enter a valid tenure' });
        setLoanSubmitting(false);
        return;
      }
      
      const loanData = {
        farmerId: farmerId,
        loanAmount: parseFloat(loanForm.loanAmount),
        loanPurpose: loanForm.purpose,
        tenure: parseInt(loanForm.tenure)
      };
      
      console.log('Submitting loan data:', loanData);
      const response = await submitLoanApplication(loanData);
      console.log('Response:', response);
      
      if (response.success) {
        setLoanSubmitMessage({ type: 'success', text: `Loan application submitted successfully! Application Number: ${response.data.applicationNumber}` });
        // Reset form
        setLoanForm({ loanAmount: '', purpose: '', tenure: '' });
        setTimeout(() => {
          setShowLoanModal(false);
          setLoanSubmitMessage(null);
        }, 3000);
      } else {
        setLoanSubmitMessage({ type: 'danger', text: response.message || 'Failed to submit application' });
      }
    } catch {
      setLoanSubmitMessage({ type: 'danger', text: 'Error submitting application. Please try again.' });
    } finally {
      setLoanSubmitting(false);
    }
  };
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsAlerts: true,
    language: 'English',
    theme: 'Light'
  });

  // Mock data
  const farmData = {
    name: 'Rajesh Kumar',
    farmId: 'FARM-001-2024',
    landHolding: 2.5,
    crops: ['Wheat', 'Rice', 'Maize'],
    soilHealth: 'Good',
    location: 'Punjab'
  };

  const loanData = {
    activeLoans: 1,
    totalBorrowed: 50000,
    amountRepaid: 12500,
    nextEMI: 5000,
    nextEMIDate: '2025-01-15'
  };

  const creditScore = 78;

  const loanHistory = [
    { id: 'L001', amount: 50000, disbursed: '2024-10-01', status: 'Active', emi: 5000, nextPayment: '2025-01-15' },
    { id: 'L002', amount: 30000, disbursed: '2024-06-01', status: 'Closed', emi: 3000, nextPayment: 'N/A' },
  ];

  const performanceData = [
    { month: 'Jan', production: 4000, target: 4500 },
    { month: 'Feb', production: 3000, target: 4500 },
    { month: 'Mar', production: 4200, target: 4500 },
    { month: 'Apr', production: 3800, target: 4500 },
    { month: 'May', production: 4500, target: 4500 },
    { month: 'Jun', production: 4800, target: 4500 },
  ];

  return (
    <div className="farmer-dashboard bg-light min-vh-100">
      {/* Header */}
      <div className="bg-success text-white py-4 mb-4">
        <Container>
          <Row className="align-items-center">
            <Col md={8}>
              <h1><FontAwesomeIcon icon={faLeaf} className="me-2" />Farmer Dashboard</h1>
              <p className="mb-0">Welcome back, {farmData.name}</p>
            </Col>
            <Col md={4} className="text-end">
              <Button variant="outline-light" size="sm" className="me-2" onClick={() => setShowChatbot(true)} title="Chat with AI Assistant">
                <FontAwesomeIcon icon={faComments} /> Help
              </Button>
              <Button variant="outline-light" size="sm" className="me-2" onClick={() => setShowNotifications(true)}>
                <FontAwesomeIcon icon={faBell} />
              </Button>
              <Button variant="outline-light" size="sm" className="me-2" onClick={() => setShowSettings(true)}>
                <FontAwesomeIcon icon={faCog} />
              </Button>
              <Button variant="outline-light" size="sm" className="me-2" title="Translate Page" onClick={() => setShowChatbot(true)}>
                <FontAwesomeIcon icon={faGlobe} /> {currentLanguage.toUpperCase()}
              </Button>
              <Button variant="outline-light" size="sm" onClick={onLogout}>
                <FontAwesomeIcon icon={faSignOutAlt} />
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      <Container>
        {/* Tab Navigation */}
        <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
          <Tab eventKey="dashboard" title="Dashboard">
            <div className="mt-4">
              {/* Quick Stats */}
              <Row className="mb-4">
          <Col md={3} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <p className="text-muted mb-1">Credit Score</p>
                    <h3 className="text-success">{creditScore}</h3>
                    <small className="text-success">Good Standing</small>
                  </div>
                  <FontAwesomeIcon icon={faChartLine} size="2x" className="text-success" />
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <p className="text-muted mb-1">Active Loans</p>
                    <h3 className="text-info">{loanData.activeLoans}</h3>
                    <small className="text-info">₹{loanData.totalBorrowed.toLocaleString()}</small>
                  </div>
                  <FontAwesomeIcon icon={faCreditCard} size="2x" className="text-info" />
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <p className="text-muted mb-1">Land Holding</p>
                    <h3 className="text-warning">{farmData.landHolding}</h3>
                    <small className="text-warning">Hectares</small>
                  </div>
                  <FontAwesomeIcon icon={faLeaf} size="2x" className="text-warning" />
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={3} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <p className="text-muted mb-1">Soil Health</p>
                    <h3 className="text-success">{farmData.soilHealth}</h3>
                    <small className="text-success">Status</small>
                  </div>
                  <FontAwesomeIcon icon={faClipboard} size="2x" className="text-success" />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Next EMI and Profile Section */}
        <Row className="mb-4">
          <Col md={4} className="mb-3">
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-primary text-white">
                <Card.Title className="mb-0">Next EMI Due</Card.Title>
              </Card.Header>
              <Card.Body>
                <h3 className="text-primary mb-3">₹{loanData.nextEMI.toLocaleString()}</h3>
                <p className="mb-2"><strong>Due Date:</strong> {loanData.nextEMIDate}</p>
                <div className="progress mb-3">
                  <ProgressBar now={75} label="75% Paid" />
                </div>
                <Button variant="success" className="w-100 mb-2">
                  <FontAwesomeIcon icon={faCreditCard} className="me-2" /> Pay Now
                </Button>
                <Button variant="outline-primary" className="w-100" onClick={() => setShowLoanModal(true)}>
                  <FontAwesomeIcon icon={faPlusCircle} className="me-2" /> Apply for Loan
                </Button>
              </Card.Body>
            </Card>
          </Col>

          <Col md={8} className="mb-3">
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-success text-white">
                <Card.Title className="mb-0">Farm Profile</Card.Title>
              </Card.Header>
              <Card.Body>
                <Row className="mb-3">
                  <Col md={6}>
                    <p className="mb-2"><strong>Farmer Name:</strong></p>
                    <p className="text-muted">{farmData.name}</p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-2"><strong>Farm ID:</strong></p>
                    <p className="text-muted">{farmData.farmId}</p>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <p className="mb-2"><strong>Location:</strong></p>
                    <p className="text-muted">{farmData.location}</p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-2"><strong>Primary Crops:</strong></p>
                    <p className="text-muted">{farmData.crops.join(', ')}</p>
                  </Col>
                </Row>
                <Button variant="outline-success" size="sm" onClick={() => setShowProfileModal(true)}>
                  <FontAwesomeIcon icon={faUser} className="me-2" /> Edit Profile
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Production Chart */}
        <Row className="mb-4">
          <Col lg={12}>
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-info text-white">
                <Card.Title className="mb-0">Production Performance</Card.Title>
              </Card.Header>
              <Card.Body>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="production" stroke="#007bff" strokeWidth={2} />
                    <Line type="monotone" dataKey="target" stroke="#28a745" strokeWidth={2} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Loan History */}
        <Row className="mb-4">
          <Col lg={12}>
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-warning text-dark">
                <Card.Title className="mb-0">Loan History</Card.Title>
              </Card.Header>
              <Card.Body>
                <Table hover responsive>
                  <thead className="bg-light">
                    <tr>
                      <th>Loan ID</th>
                      <th>Amount</th>
                      <th>Disbursed Date</th>
                      <th>Status</th>
                      <th>EMI Amount</th>
                      <th>Next Payment</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loanHistory.map((loan) => (
                      <tr key={loan.id}>
                        <td><strong>{loan.id}</strong></td>
                        <td>₹{loan.amount.toLocaleString()}</td>
                        <td>{loan.disbursed}</td>
                        <td>
                          <Badge bg={loan.status === 'Active' ? 'success' : 'secondary'}>
                            {loan.status}
                          </Badge>
                        </td>
                        <td>₹{loan.emi.toLocaleString()}</td>
                        <td>{loan.nextPayment}</td>
                        <td>
                          <Button variant="sm" className="btn-sm">
                            <FontAwesomeIcon icon={faDownload} /> View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
            </div>
          </Tab>

          <Tab eventKey="credit" title="Credit Scoring">
            <div className="mt-4">
              <CreditScoringEngine farmerId={farmData.farmId} />
            </div>
          </Tab>

          <Tab eventKey="kyc" title="KYC Verification">
            <div className="mt-4">
              <KYCVerification farmerId={farmData.farmId} />
            </div>
          </Tab>

          <Tab eventKey="productivity" title="Productivity & Risk">
            <div className="mt-4">
              <FarmProductivityIndex farmerId={farmData.farmId} />
            </div>
          </Tab>

          <Tab eventKey="harvest" title="Harvest Repayment">
            <div className="mt-4">
              <HarvestLinkedRepayment farmerId={farmData.farmId} />
            </div>
          </Tab>

          <Tab eventKey="data" title="Alternative Data">
            <div className="mt-4">
              <AlternativeDataDashboard farmerId={farmData.farmId} />
            </div>
          </Tab>
        </Tabs>
      </Container>

      {/* Loan Application Modal with Voice Input */}
      <Modal show={showLoanModal} onHide={() => setShowLoanModal(false)} size="lg">
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>Apply for Agricultural Loan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <BackButton onClick={() => setShowLoanModal(false)} variant="outline-secondary" size="sm" />
          </div>
          <Alert variant="info" className="d-flex align-items-center">
            <FontAwesomeIcon icon={faComments} className="me-2" />
            <span>Use the microphone button to speak your input!</span>
          </Alert>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Loan Amount Required (₹)</Form.Label>
              <InputGroup>
                <Form.Control 
                  type="number" 
                  placeholder="Enter amount"
                  value={loanForm.loanAmount}
                  onChange={(e) => setLoanForm({...loanForm, loanAmount: e.target.value})}
                />
                <VoiceInput 
                  onVoiceInput={(text) => {
                    const amount = text.replace(/[^0-9]/g, '');
                    setLoanForm({...loanForm, loanAmount: amount});
                  }}
                  language={currentLanguage === 'hi' ? 'hi-IN' : 'en-US'}
                  placeholder="Speak amount"
                />
              </InputGroup>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Purpose</Form.Label>
              <InputGroup>
                <Form.Control 
                  as="select"
                  value={loanForm.purpose}
                  onChange={(e) => setLoanForm({...loanForm, purpose: e.target.value})}
                >
                  <option value="">Select Purpose</option>
                  <option value="Crop Production">Crop Production</option>
                  <option value="Equipment Purchase">Equipment Purchase</option>
                  <option value="Irrigation">Irrigation</option>
                  <option value="Other">Other</option>
                </Form.Control>
                <VoiceInput 
                  onVoiceInput={(text) => {
                    setLoanForm({...loanForm, purpose: text});
                  }}
                  language={currentLanguage === 'hi' ? 'hi-IN' : 'en-US'}
                  placeholder="Speak purpose"
                />
              </InputGroup>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Preferred Tenure (Months)</Form.Label>
              <InputGroup>
                <Form.Control 
                  type="number" 
                  placeholder="12-24"
                  value={loanForm.tenure}
                  onChange={(e) => setLoanForm({...loanForm, tenure: e.target.value})}
                />
                <VoiceInput 
                  onVoiceInput={(text) => {
                    const months = text.replace(/[^0-9]/g, '');
                    setLoanForm({...loanForm, tenure: months});
                  }}
                  language={currentLanguage === 'hi' ? 'hi-IN' : 'en-US'}
                  placeholder="Speak tenure"
                />
              </InputGroup>
            </Form.Group>
          </Form>
          {loanSubmitMessage && (
            <Alert variant={loanSubmitMessage.type} className="mt-3">
              {loanSubmitMessage.text}
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLoanModal(false)} disabled={loanSubmitting}>Close</Button>
          <Button 
            variant="success" 
            onClick={handleLoanSubmit}
            disabled={loanSubmitting}
          >
            {loanSubmitting ? 'Submitting...' : 'Submit Application'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Notifications Modal */}
      <Modal show={showNotifications} onHide={() => setShowNotifications(false)} size="lg">
        <Modal.Header closeButton className="bg-info text-white">
          <Modal.Title>
            <FontAwesomeIcon icon={faBell} className="me-2" /> Notifications
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {notifications.length > 0 ? (
            <div className="notification-list">
              {notifications.map((notif) => (
                <div key={notif.id} className={`alert alert-${notif.type === 'success' ? 'success' : notif.type === 'warning' ? 'warning' : 'info'} mb-3`}>
                  <div className="d-flex justify-content-between">
                    <p className="mb-1"><strong>{notif.message}</strong></p>
                    <small className="text-muted">{notif.date}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted text-center">No notifications</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowNotifications(false)}>Close</Button>
        </Modal.Footer>
      </Modal>

      {/* Settings Modal */}
      <Modal show={showSettings} onHide={() => setShowSettings(false)} size="lg">
        <Modal.Header closeButton className="bg-warning text-dark">
          <Modal.Title>
            <FontAwesomeIcon icon={faCog} className="me-2" /> Settings
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Email Notifications</Form.Label>
              <Form.Check 
                type="switch" 
                id="email-switch"
                checked={settings.emailNotifications}
                onChange={(e) => setSettings({...settings, emailNotifications: e.target.checked})}
                label="Receive email alerts for EMI due dates, loan approvals, and farm advisories"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>SMS Alerts</Form.Label>
              <Form.Check 
                type="switch" 
                id="sms-switch"
                checked={settings.smsAlerts}
                onChange={(e) => setSettings({...settings, smsAlerts: e.target.checked})}
                label="Receive SMS alerts for critical updates and reminders"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Language</Form.Label>
              <Form.Select 
                value={settings.language}
                onChange={(e) => setSettings({...settings, language: e.target.value})}
              >
                <option>English</option>
                <option>Hindi</option>
                <option>Punjabi</option>
                <option>Tamil</option>
                <option>Marathi</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Theme</Form.Label>
              <Form.Select 
                value={settings.theme}
                onChange={(e) => setSettings({...settings, theme: e.target.value})}
              >
                <option>Light</option>
                <option>Dark</option>
                <option>Auto</option>
              </Form.Select>
            </Form.Group>

            <hr />

            <h6 className="mb-3">Account Settings</h6>
            <Button variant="outline-primary" className="me-2 mb-2">
              <FontAwesomeIcon icon={faUser} className="me-2" /> Change Password
            </Button>
            <Button variant="outline-danger" className="mb-2">
              <FontAwesomeIcon icon={faSignOutAlt} className="me-2" /> Delete Account
            </Button>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSettings(false)}>Close</Button>
          <Button variant="warning" onClick={() => {
            setShowSettings(false);
            alert('Settings saved successfully!');
          }}>Save Changes</Button>
        </Modal.Footer>
      </Modal>

      {/* Profile Modal */}
      <Modal show={showProfileModal} onHide={() => setShowProfileModal(false)} size="lg">
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>Edit Farm Profile</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Farmer Name</Form.Label>
              <Form.Control defaultValue={farmData.name} />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Land Holding (Hectares)</Form.Label>
              <Form.Control type="number" defaultValue={farmData.landHolding} step="0.1" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Primary Crops</Form.Label>
              <Form.Control defaultValue={farmData.crops.join(', ')} />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowProfileModal(false)}>Close</Button>
          <Button variant="success" onClick={() => setShowProfileModal(false)}>Save Changes</Button>
        </Modal.Footer>
      </Modal>

      {/* Chatbot Modal */}
      <Modal show={showChatbot} onHide={() => setShowChatbot(false)} size="lg">
        <Modal.Header closeButton className="bg-info text-white">
          <Modal.Title>
            <FontAwesomeIcon icon={faComments} className="me-2" /> AI Assistant
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
          <div className="p-3" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
            {chatMessages.map((msg) => (
              <div key={msg.id} className={`mb-2 ${msg.sender === 'user' ? 'text-end' : 'text-start'}`}>
                <div 
                  className={`d-inline-block p-2 rounded ${msg.sender === 'user' ? 'bg-success text-white' : 'bg-light text-dark'}`}
                  style={{ maxWidth: '80%', wordWrap: 'break-word' }}
                >
                  <small>{msg.text}</small>
                </div>
              </div>
            ))}
          </div>
        </Modal.Body>
        <Modal.Footer className="bg-light">
          <div className="w-100 d-flex gap-2">
            <Form.Control 
              type="text"
              size="sm"
              placeholder="Ask me anything..."
              value={chatInput}
              disabled={chatLoading}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={async (e) => {
                if (e.key === 'Enter' && chatInput.trim() && !chatLoading) {
                  const userMessage = chatInput.trim();
                  const newMsg = { id: chatMessages.length + 1, sender: 'user', text: userMessage };
                  setChatMessages([...chatMessages, newMsg]);
                  setChatInput('');
                  setChatLoading(true);
                  
                  try {
                    const response = await sendChatMessage(userMessage, currentLanguage, { userType: 'farmer' });
                    if (response.success && response.data) {
                      setChatMessages(prev => [...prev, { 
                        id: prev.length + 1, 
                        sender: 'bot', 
                        text: response.data.botResponse 
                      }]);
                    } else {
                      setChatMessages(prev => [...prev, { 
                        id: prev.length + 1, 
                        sender: 'bot', 
                        text: 'Sorry, I encountered an error. Please try again.' 
                      }]);
                    }
                  } catch (error) {
                    console.error('Chat error:', error);
                    setChatMessages(prev => [...prev, { 
                      id: prev.length + 1, 
                      sender: 'bot', 
                      text: 'Sorry, I\'m having trouble connecting. Please try again later.' 
                    }]);
                  } finally {
                    setChatLoading(false);
                  }
                }
              }}
            />
            <Button 
              variant="success" 
              size="sm" 
              disabled={chatLoading || !chatInput.trim()}
              onClick={async () => {
                if (chatInput.trim() && !chatLoading) {
                  const userMessage = chatInput.trim();
                  const newMsg = { id: chatMessages.length + 1, sender: 'user', text: userMessage };
                  setChatMessages([...chatMessages, newMsg]);
                  setChatInput('');
                  setChatLoading(true);
                  
                  try {
                    const response = await sendChatMessage(userMessage, currentLanguage, { userType: 'farmer' });
                    if (response.success && response.data) {
                      setChatMessages(prev => [...prev, { 
                        id: prev.length + 1, 
                        sender: 'bot', 
                        text: response.data.botResponse 
                      }]);
                    } else {
                      setChatMessages(prev => [...prev, { 
                        id: prev.length + 1, 
                        sender: 'bot', 
                        text: 'Sorry, I encountered an error. Please try again.' 
                      }]);
                    }
                  } catch (error) {
                    console.error('Chat error:', error);
                    setChatMessages(prev => [...prev, { 
                      id: prev.length + 1, 
                      sender: 'bot', 
                      text: 'Sorry, I\'m having trouble connecting. Please try again later.' 
                    }]);
                  } finally {
                    setChatLoading(false);
                  }
                }
              }}
            >
              {chatLoading ? <Spinner animation="border" size="sm" /> : 'Send'}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Language Selector Modal */}
      <Modal show={showChatbot && currentLanguage} onHide={() => setShowChatbot(false)} size="sm">
        <Modal.Header closeButton className="bg-warning text-dark">
          <Modal.Title>
            <FontAwesomeIcon icon={faGlobe} className="me-2" /> Select Language
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="d-grid gap-2">
            <Button variant="outline-success" size="sm" onClick={() => { setCurrentLanguage('en'); setShowChatbot(false); }}>🇬🇧 English</Button>
            <Button variant="outline-success" size="sm" onClick={() => { setCurrentLanguage('hi'); setShowChatbot(false); }}>🇮🇳 हिंदी</Button>
            <Button variant="outline-success" size="sm" onClick={() => { setCurrentLanguage('pa'); setShowChatbot(false); }}>🇵🇰 ਪੰਜਾਬੀ</Button>
            <Button variant="outline-success" size="sm" onClick={() => { setCurrentLanguage('ta'); setShowChatbot(false); }}>🇮🇳 தமிழ்</Button>
            <Button variant="outline-success" size="sm" onClick={() => { setCurrentLanguage('mr'); setShowChatbot(false); }}>🇮🇳 मराठी</Button>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default FarmerDashboard;
