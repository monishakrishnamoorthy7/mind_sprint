import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Table, Modal, Form, ProgressBar, Tabs, Tab, Spinner } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBank, faBell, faCog, faSignOutAlt, faCheck, faTimes, faEye, faPaperclip, faClock, faComments, faGlobe } from '@fortawesome/free-solid-svg-icons';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import GroupLendingDashboard from './GroupLendingDashboard';
import CreditScoringEngine from './CreditScoringEngine';
import { sendChatMessage } from '../services/api';

const BankerDashboard = ({ onLogout }) => {
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [activeTab, setActiveTab] = useState('portfolio');
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello! How can I help you today?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const notifications = [
    { id: 1, message: '5 new loan applications submitted today', type: 'info', date: '2025-01-10' },
    { id: 2, message: 'Portfolio default rate decreased to 1.8%', type: 'success', date: '2025-01-09' },
    { id: 3, message: 'Pending documentation: APP008, APP009, APP010', type: 'warning', date: '2025-01-08' },
    { id: 4, message: 'Monthly collection report is ready for download', type: 'info', date: '2025-01-07' },
  ];
  const [settings, setSettings] = useState({
    emailNotifications: true,
    applicationAlerts: true,
    collectionReminders: true,
    language: 'English'
  });

  const bankStats = {
    totalApplications: 156,
    approvedLoans: 89,
    pendingApprovals: 34,
    totalDisbursed: 4500000,
    activeLoans: 76,
    defaultRate: 2.3
  };

  const applications = [
    {
      id: 'APP001',
      farmerName: 'Rajesh Kumar',
      farmId: 'FARM-001-2024',
      amount: 50000,
      purpose: 'Crop Production',
      status: 'Under Review',
      creditScore: 78,
      submittedDate: '2024-12-08',
      riskLevel: 'Low'
    },
    {
      id: 'APP002',
      farmerName: 'Priya Singh',
      farmId: 'FARM-002-2024',
      amount: 75000,
      purpose: 'Equipment Purchase',
      status: 'Pending Documentation',
      creditScore: 65,
      submittedDate: '2024-12-05',
      riskLevel: 'Medium'
    },
    {
      id: 'APP003',
      farmerName: 'Amit Patel',
      farmId: 'FARM-003-2024',
      amount: 100000,
      purpose: 'Irrigation System',
      status: 'Approved',
      creditScore: 85,
      submittedDate: '2024-11-30',
      riskLevel: 'Low'
    },
    {
      id: 'APP004',
      farmerName: 'Sunita Sharma',
      farmId: 'FARM-004-2024',
      amount: 40000,
      purpose: 'Seeds & Fertilizers',
      status: 'Rejected',
      creditScore: 45,
      submittedDate: '2024-11-25',
      riskLevel: 'High'
    },
  ];

  const portfolioData = [
    { month: 'Jul', activeLoans: 45, disbursedAmount: 2200000 },
    { month: 'Aug', activeLoans: 52, disbursedAmount: 2650000 },
    { month: 'Sep', activeLoans: 60, disbursedAmount: 3100000 },
    { month: 'Oct', activeLoans: 68, disbursedAmount: 3600000 },
    { month: 'Nov', activeLoans: 72, disbursedAmount: 4100000 },
    { month: 'Dec', activeLoans: 76, disbursedAmount: 4500000 },
  ];

  const statusBreakdown = [
    { name: 'Approved', value: 89, fill: '#28a745' },
    { name: 'Pending', value: 34, fill: '#ffc107' },
    { name: 'Rejected', value: 33, fill: '#dc3545' },
  ];

  const handleViewApplication = (app) => {
    setSelectedApplication(app);
    setShowApplicationModal(true);
  };

  const handleApprove = (app) => {
    setSelectedApplication(app);
    setShowApprovalModal(true);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userMessage = {
      id: chatMessages.length + 1,
      sender: 'user',
      text: chatInput
    };
    setChatMessages([...chatMessages, userMessage]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await sendChatMessage(chatInput, currentLanguage, 'banker');
      
      if (response.success) {
        const botMessage = {
          id: chatMessages.length + 2,
          sender: 'bot',
          text: response.data.response
        };
        setChatMessages(prev => [...prev, botMessage]);
      } else {
        const errorMessage = {
          id: chatMessages.length + 2,
          sender: 'bot',
          text: 'Sorry, I encountered an error. Please try again.'
        };
        setChatMessages(prev => [...prev, errorMessage]);
      }
    } catch {
      const errorMessage = {
        id: chatMessages.length + 2,
        sender: 'bot',
        text: 'Sorry, I could not process your request. Please try again later.'
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="banker-dashboard bg-light min-vh-100">
      {/* Header */}
      <div className="bg-primary text-white py-4 mb-4">
        <Container>
          <Row className="align-items-center">
            <Col md={8}>
              <h1><FontAwesomeIcon icon={faBank} className="me-2" />Banker Dashboard</h1>
              <p className="mb-0">Agricultural Credit Portfolio Management</p>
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
              <Button variant="outline-light" size="sm" className="me-2" title="Translate Page" onClick={() => setShowLanguageSelector(true)}>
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
          <Tab eventKey="portfolio" title="Portfolio Overview">
            <div className="mt-4">
              {/* Quick Stats */}
              <Row className="mb-4">
          <Col md={2} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <p className="text-muted mb-1 small">Total Applications</p>
                <h3 className="text-primary">{bankStats.totalApplications}</h3>
                <small className="text-success">+12 this month</small>
              </Card.Body>
            </Card>
          </Col>

          <Col md={2} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <p className="text-muted mb-1 small">Approved Loans</p>
                <h3 className="text-success">{bankStats.approvedLoans}</h3>
                <small className="text-muted">57% approval rate</small>
              </Card.Body>
            </Card>
          </Col>

          <Col md={2} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <p className="text-muted mb-1 small">Pending Review</p>
                <h3 className="text-warning">{bankStats.pendingApprovals}</h3>
                <small className="text-danger">Requires action</small>
              </Card.Body>
            </Card>
          </Col>

          <Col md={2} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <p className="text-muted mb-1 small">Total Disbursed</p>
                <h3 className="text-info">₹{(bankStats.totalDisbursed / 100000).toFixed(1)}L</h3>
                <small className="text-muted">Active portfolio</small>
              </Card.Body>
            </Card>
          </Col>

          <Col md={2} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <p className="text-muted mb-1 small">Active Loans</p>
                <h3 className="text-dark">{bankStats.activeLoans}</h3>
                <small className="text-muted">Currently serviced</small>
              </Card.Body>
            </Card>
          </Col>

          <Col md={2} className="mb-3">
            <Card className="shadow-sm border-0 h-100">
              <Card.Body>
                <p className="text-muted mb-1 small">Default Rate</p>
                <h3 className="text-secondary">{bankStats.defaultRate}%</h3>
                <small className="text-success">Low risk</small>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Charts */}
        <Row className="mb-4">
          <Col lg={8} className="mb-3">
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-primary text-white">
                <Card.Title className="mb-0">Loan Portfolio Growth</Card.Title>
              </Card.Header>
              <Card.Body>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={portfolioData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="activeLoans" stroke="#007bff" strokeWidth={2} name="Active Loans" />
                    <Line yAxisId="right" type="monotone" dataKey="disbursedAmount" stroke="#28a745" strokeWidth={2} name="Disbursed (₹)" />
                  </LineChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4} className="mb-3">
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-success text-white">
                <Card.Title className="mb-0">Application Status</Card.Title>
              </Card.Header>
              <Card.Body className="text-center">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={statusBreakdown} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                      {statusBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Loan Applications Table */}
        <Row className="mb-4">
          <Col lg={12}>
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-warning text-dark">
                <div className="d-flex justify-content-between align-items-center">
                  <Card.Title className="mb-0">Pending Loan Applications</Card.Title>
                  <span className="badge bg-danger">{bankStats.pendingApprovals} Pending</span>
                </div>
              </Card.Header>
              <Card.Body>
                <div className="table-responsive">
                  <Table hover>
                    <thead className="bg-light">
                      <tr>
                        <th>Application ID</th>
                        <th>Farmer Name</th>
                        <th>Loan Amount</th>
                        <th>Purpose</th>
                        <th>Credit Score</th>
                        <th>Status</th>
                        <th>Risk Level</th>
                        <th>Submitted</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((app) => (
                        <tr key={app.id}>
                          <td><strong>{app.id}</strong></td>
                          <td>{app.farmerName}</td>
                          <td>₹{app.amount.toLocaleString()}</td>
                          <td>{app.purpose}</td>
                          <td>
                            <span className="badge bg-info">{app.creditScore}</span>
                          </td>
                          <td>
                            <Badge bg={
                              app.status === 'Approved' ? 'success' : 
                              app.status === 'Rejected' ? 'danger' :
                              app.status === 'Under Review' ? 'primary' :
                              'warning'
                            }>
                              {app.status}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={
                              app.riskLevel === 'Low' ? 'success' :
                              app.riskLevel === 'High' ? 'danger' :
                              'warning'
                            }>
                              {app.riskLevel}
                            </Badge>
                          </td>
                          <td>{app.submittedDate}</td>
                          <td>
                            <Button 
                              variant="outline-primary" 
                              size="sm" 
                              className="me-2"
                              onClick={() => handleViewApplication(app)}
                            >
                              <FontAwesomeIcon icon={faEye} /> View
                            </Button>
                            {app.status === 'Under Review' && (
                              <Button 
                                variant="outline-success" 
                                size="sm"
                                onClick={() => handleApprove(app)}
                              >
                                <FontAwesomeIcon icon={faCheck} /> Review
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Portfolio Summary */}
        <Row className="mb-4">
          <Col lg={12}>
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-info text-white">
                <Card.Title className="mb-0">Loan Portfolio Summary</Card.Title>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6} className="mb-3">
                    <h6 className="mb-2">Portfolio Distribution by Purpose</h6>
                    <ul className="list-unstyled">
                      <li className="mb-2">
                        <strong>Crop Production</strong>
                        <ProgressBar now={45} className="mt-1" />
                        <small className="text-muted">45% - ₹20.25 Lakhs</small>
                      </li>
                      <li className="mb-2">
                        <strong>Equipment Purchase</strong>
                        <ProgressBar now={30} variant="success" className="mt-1" />
                        <small className="text-muted">30% - ₹13.5 Lakhs</small>
                      </li>
                      <li>
                        <strong>Irrigation Systems</strong>
                        <ProgressBar now={25} variant="warning" className="mt-1" />
                        <small className="text-muted">25% - ₹11.25 Lakhs</small>
                      </li>
                    </ul>
                  </Col>
                  <Col md={6} className="mb-3">
                    <h6 className="mb-2">Portfolio Health Metrics</h6>
                    <ul className="list-unstyled">
                      <li className="mb-3">
                        <strong>EMI Collection Rate</strong>
                        <ProgressBar now={96} variant="success" className="mt-1" />
                        <small className="text-muted">96% - Excellent</small>
                      </li>
                      <li className="mb-3">
                        <strong>Loan Recovery Rate</strong>
                        <ProgressBar now={94} variant="success" className="mt-1" />
                        <small className="text-muted">94% - On track</small>
                      </li>
                      <li>
                        <strong>Average Farmer Score</strong>
                        <ProgressBar now={74} variant="info" className="mt-1" />
                        <small className="text-muted">74/100 - Good</small>
                      </li>
                    </ul>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
            </div>
          </Tab>

          <Tab eventKey="fpo" title="FPO/JLG Management">
            <div className="mt-4">
              <GroupLendingDashboard groupId="FPO-001" />
            </div>
          </Tab>

          <Tab eventKey="scoring" title="Credit Scoring Engine">
            <div className="mt-4">
              <CreditScoringEngine farmerId="FARM-001" />
            </div>
          </Tab>
        </Tabs>
      </Container>

      {/* Application Details Modal */}
      <Modal show={showApplicationModal} onHide={() => setShowApplicationModal(false)} size="lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Loan Application Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedApplication && (
            <>
              <div className="mb-4">
                <h5 className="mb-3">Applicant Information</h5>
                <Row>
                  <Col md={6} className="mb-2">
                    <p className="text-muted small">Farmer Name</p>
                    <p><strong>{selectedApplication.farmerName}</strong></p>
                  </Col>
                  <Col md={6} className="mb-2">
                    <p className="text-muted small">Farm ID</p>
                    <p><strong>{selectedApplication.farmId}</strong></p>
                  </Col>
                  <Col md={6} className="mb-2">
                    <p className="text-muted small">Loan Amount</p>
                    <p><strong>₹{selectedApplication.amount.toLocaleString()}</strong></p>
                  </Col>
                  <Col md={6} className="mb-2">
                    <p className="text-muted small">Credit Score</p>
                    <p><strong className="text-info">{selectedApplication.creditScore}</strong></p>
                  </Col>
                </Row>
              </div>

              <div className="mb-4">
                <h5 className="mb-3">Assessment</h5>
                <Row>
                  <Col md={6} className="mb-2">
                    <p className="text-muted small">Purpose</p>
                    <p><strong>{selectedApplication.purpose}</strong></p>
                  </Col>
                  <Col md={6} className="mb-2">
                    <p className="text-muted small">Risk Level</p>
                    <p>
                      <Badge bg={selectedApplication.riskLevel === 'Low' ? 'success' : selectedApplication.riskLevel === 'High' ? 'danger' : 'warning'}>
                        {selectedApplication.riskLevel}
                      </Badge>
                    </p>
                  </Col>
                </Row>
              </div>

              <div className="mb-4">
                <h5 className="mb-3">Required Documents</h5>
                <ul className="list-group">
                  <li className="list-group-item">
                    <FontAwesomeIcon icon={faPaperclip} className="me-2 text-success" />
                    <strong>Land Records</strong> - Verified <FontAwesomeIcon icon={faCheck} className="text-success" />
                  </li>
                  <li className="list-group-item">
                    <FontAwesomeIcon icon={faPaperclip} className="me-2 text-success" />
                    <strong>Soil Health Card</strong> - Submitted <FontAwesomeIcon icon={faCheck} className="text-success" />
                  </li>
                  <li className="list-group-item">
                    <FontAwesomeIcon icon={faPaperclip} className="me-2 text-warning" />
                    <strong>Bank Statements</strong> - Pending <FontAwesomeIcon icon={faClock} className="text-warning" />
                  </li>
                  <li className="list-group-item">
                    <FontAwesomeIcon icon={faPaperclip} className="me-2 text-success" />
                    <strong>Identity Proof</strong> - Verified <FontAwesomeIcon icon={faCheck} className="text-success" />
                  </li>
                </ul>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowApplicationModal(false)}>Close</Button>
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
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`mb-3 text-${msg.sender === 'bot' ? 'start' : 'end'}`}>
              <div className={`badge bg-${msg.sender === 'bot' ? 'info' : 'success'} p-2`}>
                {msg.text}
              </div>
            </div>
          ))}
        </Modal.Body>
        <Modal.Footer>
          <Form.Control
            placeholder="Ask me anything..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !chatLoading) {
                handleSendMessage();
              }
            }}
            disabled={chatLoading}
          />
          <Button
            variant="info"
            onClick={handleSendMessage}
            disabled={chatLoading || !chatInput.trim()}
          >
            {chatLoading ? <Spinner animation="border" size="sm" /> : 'Send'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Language Selector Modal */}
      <Modal show={showLanguageSelector} onHide={() => setShowLanguageSelector(false)} size="sm" centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>
            <FontAwesomeIcon icon={faGlobe} className="me-2" /> Select Language
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <Button
            variant={currentLanguage === 'en' ? 'primary' : 'outline-primary'}
            className="m-2 w-100"
            size="lg"
            onClick={() => {
              setCurrentLanguage('en');
              setShowLanguageSelector(false);
            }}
          >
            🇬🇧 English
          </Button>
          <Button
            variant={currentLanguage === 'hi' ? 'primary' : 'outline-primary'}
            className="m-2 w-100"
            size="lg"
            onClick={() => {
              setCurrentLanguage('hi');
              setShowLanguageSelector(false);
            }}
          >
            🇮🇳 हिंदी
          </Button>
          <Button
            variant={currentLanguage === 'pa' ? 'primary' : 'outline-primary'}
            className="m-2 w-100"
            size="lg"
            onClick={() => {
              setCurrentLanguage('pa');
              setShowLanguageSelector(false);
            }}
          >
            🇵🇰 ਪੰਜਾਬੀ
          </Button>
          <Button
            variant={currentLanguage === 'ta' ? 'primary' : 'outline-primary'}
            className="m-2 w-100"
            size="lg"
            onClick={() => {
              setCurrentLanguage('ta');
              setShowLanguageSelector(false);
            }}
          >
            🇮🇳 தமிழ்
          </Button>
          <Button
            variant={currentLanguage === 'mr' ? 'primary' : 'outline-primary'}
            className="m-2 w-100"
            size="lg"
            onClick={() => {
              setCurrentLanguage('mr');
              setShowLanguageSelector(false);
            }}
          >
            🇮🇳 मराठी
          </Button>
        </Modal.Body>
      </Modal>

      {/* Approval Modal */}
      <Modal show={showApprovalModal} onHide={() => setShowApprovalModal(false)} size="lg">
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>Approve/Reject Application</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedApplication && (
            <>
              <div className="alert alert-info mb-4">
                <strong>Application:</strong> {selectedApplication.id} | <strong>Amount:</strong> ₹{selectedApplication.amount.toLocaleString()} | <strong>Farmer:</strong> {selectedApplication.farmerName}
              </div>

              <Form>
                <Form.Group className="mb-3">
                  <Form.Label><strong>Decision</strong></Form.Label>
                  <div>
                    <Form.Check
                      type="radio"
                      label="Approve"
                      name="decision"
                      id="approve"
                      defaultChecked
                    />
                    <Form.Check
                      type="radio"
                      label="Request Additional Documentation"
                      name="decision"
                      id="additional"
                    />
                    <Form.Check
                      type="radio"
                      label="Reject"
                      name="decision"
                      id="reject"
                    />
                  </div>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label><strong>Approved Amount (₹)</strong></Form.Label>
                  <Form.Control type="number" defaultValue={selectedApplication.amount} />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label><strong>Loan Tenure (Months)</strong></Form.Label>
                  <Form.Control type="number" defaultValue="12" />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label><strong>Interest Rate (%)</strong></Form.Label>
                  <Form.Control type="number" defaultValue="7.5" step="0.1" />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label><strong>Comments/Remarks</strong></Form.Label>
                  <Form.Control as="textarea" rows={3} placeholder="Add any comments or conditions..." />
                </Form.Group>
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowApprovalModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => setShowApprovalModal(false)}>
            <FontAwesomeIcon icon={faTimes} className="me-2" /> Reject
          </Button>
          <Button variant="success" onClick={() => setShowApprovalModal(false)}>
            <FontAwesomeIcon icon={faCheck} className="me-2" /> Approve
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
                label="Receive email notifications for new applications and portfolio updates"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Application Alerts</Form.Label>
              <Form.Check 
                type="switch" 
                id="app-switch"
                checked={settings.applicationAlerts}
                onChange={(e) => setSettings({...settings, applicationAlerts: e.target.checked})}
                label="Get alerts for new loan applications and status changes"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Collection Reminders</Form.Label>
              <Form.Check 
                type="switch" 
                id="collection-switch"
                checked={settings.collectionReminders}
                onChange={(e) => setSettings({...settings, collectionReminders: e.target.checked})}
                label="Receive reminders for upcoming EMI collections"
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
                <option>Regional Languages</option>
              </Form.Select>
            </Form.Group>

            <hr />

            <h6 className="mb-3">Account Settings</h6>
            <Button variant="outline-primary" className="me-2 mb-2">
              <FontAwesomeIcon icon={faBank} className="me-2" /> Change Password
            </Button>
            <Button variant="outline-secondary" className="mb-2">
              Export Reports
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
    </div>
  );
};

export default BankerDashboard;
