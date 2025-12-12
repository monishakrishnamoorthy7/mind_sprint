import React, { useState } from 'react';
import { Card, Row, Col, Badge, Button, Table, ProgressBar, Alert, Modal, Form } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faLeaf, faCreditCard, faChartBar, faMapMarkerAlt, faPhone, faUser } from '@fortawesome/free-solid-svg-icons';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const GroupLendingDashboard = ({ groupId = 'FPO-001' }) => {
  const [showGroupModal, setShowGroupModal] = useState(false);

  const groupData = {
    groupId: groupId,
    groupName: 'Patiala Agricultural Farmers Producer Organization',
    groupType: 'FPO (Farmer Producer Organization)',
    registrationDate: '2020-06-15',
    totalMembers: 245,
    activeMembers: 198,
    location: 'Patiala, Punjab',
    contact: '+91-98765-43210',
    facilitator: 'Harjinder Singh',
    groupStatus: 'Active',
    
    groupPortfolio: {
      totalLoansGiven: 48,
      activeLoans: 38,
      totalDisbursed: 19500000,
      totalCollected: 14200000,
      defaultRate: 1.8,
      collectionRate: 94.2
    },
    
    groupMembers: [
      { id: 1, name: 'Rajesh Kumar', loanAmount: 500000, status: 'Active', cropType: 'Wheat', farmSize: 2.5, repaymentStatus: 'On Time' },
      { id: 2, name: 'Priya Singh', loanAmount: 350000, status: 'Active', cropType: 'Rice', farmSize: 1.8, repaymentStatus: 'On Time' },
      { id: 3, name: 'Amit Patel', loanAmount: 450000, status: 'Completed', cropType: 'Maize', farmSize: 2.2, repaymentStatus: 'Closed' },
      { id: 4, name: 'Sunita Sharma', loanAmount: 300000, status: 'Active', cropType: 'Vegetables', farmSize: 1.5, repaymentStatus: 'On Time' },
      { id: 5, name: 'Bhupinder Kaur', loanAmount: 400000, status: 'Active', cropType: 'Cotton', farmSize: 2.0, repaymentStatus: '15 Days Due' }
    ],
    
    loanBreakdown: [
      { purpose: 'Crop Production', amount: 8500000, members: 18 },
      { purpose: 'Equipment', amount: 5200000, members: 12 },
      { purpose: 'Irrigation', amount: 3800000, members: 10 },
      { purpose: 'Storage', amount: 2000000, members: 8 }
    ],
    
    monthlyCollections: [
      { month: 'Oct', target: 1200000, actual: 1150000, collection: 96 },
      { month: 'Nov', target: 1200000, actual: 1180000, collection: 98 },
      { month: 'Dec', target: 1200000, actual: 1200000, collection: 100 },
      { month: 'Jan', target: 1200000, actual: 1100000, collection: 92 },
      { month: 'Feb', target: 1200000, actual: 1150000, collection: 96 },
      { month: 'Mar', target: 1200000, actual: 1150000, collection: 96 }
    ],
    
    groupChallenges: [
      { issue: 'Water scarcity in 3 villages', impact: 'Yield reduction', mitigation: 'Promoting micro-irrigation' },
      { issue: 'Market price volatility', impact: 'Repayment capacity', mitigation: 'Price guarantee schemes' },
      { issue: 'Pest outbreak in May', impact: 'Potential crop loss', mitigation: 'Monitoring & advisory' }
    ],
    
    groupInitiatives: [
      { initiative: 'Collective Input Procurement', savings: '15-20%', members: 180 },
      { initiative: 'Market Aggregation', scope: 'Direct market linkage', members: 145 },
      { initiative: 'Knowledge Sharing', frequency: 'Bi-weekly sessions', members: 198 },
      { initiative: 'Crop Insurance Pool', coverage: '98% of loans', members: 195 }
    ]
  };

  const cropDistribution = [
    { name: 'Wheat', value: 85, fill: '#FF8C42' },
    { name: 'Rice', value: 62, fill: '#9DC3E6' },
    { name: 'Maize', value: 45, fill: '#F4B084' },
    { name: 'Vegetables', value: 32, fill: '#70AD47' },
    { name: 'Cotton', value: 24, fill: '#D5A6BD' }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active':
        return <Badge bg="success">Active</Badge>;
      case 'Completed':
        return <Badge bg="secondary">Completed</Badge>;
      case 'On Time':
        return <Badge bg="success">On Time</Badge>;
      case '15 Days Due':
        return <Badge bg="warning">15 Days Due</Badge>;
      default:
        return <Badge bg="info">{status}</Badge>;
    }
  };

  return (
    <Card className="shadow-sm border-0">
      <Card.Header className="bg-primary text-white">
        <Card.Title className="mb-0">
          <FontAwesomeIcon icon={faUsers} className="me-2" />
          FPO/JLG Group Lending Dashboard
        </Card.Title>
      </Card.Header>

      <Card.Body>
        {/* Group Overview */}
        <Alert variant="info" className="mb-4">
          <Row>
            <Col md={8}>
              <h6 className="mb-2">{groupData.groupName}</h6>
              <p className="mb-1 small">
                <FontAwesomeIcon icon={faMapMarkerAlt} className="me-2" />
                {groupData.location} | {groupData.groupType}
              </p>
              <p className="mb-0 small">
                <FontAwesomeIcon icon={faPhone} className="me-2" />
                {groupData.contact} | Facilitator: {groupData.facilitator}
              </p>
            </Col>
            <Col md={4} className="text-end">
              <Badge bg="success" className="fs-6 p-2">Active Since {groupData.registrationDate}</Badge>
            </Col>
          </Row>
        </Alert>

        {/* Key Statistics */}
        <Row className="mb-4">
          <Col md={2} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-primary">{groupData.totalMembers}</h5>
                <small className="text-muted">Total Members</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-success">{groupData.activeMembers}</h5>
                <small className="text-muted">Active Members</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-info">₹{(groupData.groupPortfolio.totalDisbursed / 10000000).toFixed(1)}Cr</h5>
                <small className="text-muted">Disbursed</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-warning">{groupData.groupPortfolio.collectionRate}%</h5>
                <small className="text-muted">Collection Rate</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-danger">{groupData.groupPortfolio.defaultRate}%</h5>
                <small className="text-muted">Default Rate</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={2} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-secondary">{groupData.groupPortfolio.activeLoans}</h5>
                <small className="text-muted">Active Loans</small>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Portfolio Overview */}
        <Row className="mb-4">
          <Col lg={8} className="mb-3">
            <Card className="border-0">
              <Card.Header className="bg-light">
                <Card.Title className="mb-0 small fw-bold">Loan Purpose Breakdown</Card.Title>
              </Card.Header>
              <Card.Body>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={groupData.loanBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="purpose" />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${(value / 1000000).toFixed(1)}M`} />
                    <Bar dataKey="amount" fill="#007bff" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4} className="mb-3">
            <Card className="border-0">
              <Card.Header className="bg-light">
                <Card.Title className="mb-0 small fw-bold">Crop Diversity</Card.Title>
              </Card.Header>
              <Card.Body>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={cropDistribution} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                      {cropDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Monthly Collections */}
        <Card className="border-0 mb-4">
          <Card.Header className="bg-light">
            <Card.Title className="mb-0 small fw-bold">Monthly Collections Performance</Card.Title>
          </Card.Header>
          <Card.Body>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={groupData.monthlyCollections}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${(value / 100000).toFixed(1)}L`} />
                <Legend />
                <Bar dataKey="target" fill="#dee2e6" name="Target" />
                <Bar dataKey="actual" fill="#28a745" name="Actual" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card.Body>
        </Card>

        {/* Group Members */}
        <h6 className="mb-3"><FontAwesomeIcon icon={faUser} /> Group Members Overview</h6>
        <div className="table-responsive mb-4">
          <Table hover size="sm">
            <thead className="bg-light">
              <tr>
                <th>Member Name</th>
                <th>Loan Amount</th>
                <th>Crop Type</th>
                <th>Farm Size</th>
                <th>Loan Status</th>
                <th>Repayment Status</th>
              </tr>
            </thead>
            <tbody>
              {groupData.groupMembers.map((member) => (
                <tr key={member.id}>
                  <td className="fw-bold">{member.name}</td>
                  <td>₹{(member.loanAmount / 100000).toFixed(1)}L</td>
                  <td>{member.cropType}</td>
                  <td>{member.farmSize} ha</td>
                  <td>{getStatusBadge(member.status)}</td>
                  <td>
                    <Badge bg={member.repaymentStatus === 'On Time' ? 'success' : member.repaymentStatus === '15 Days Due' ? 'warning' : 'secondary'}>
                      {member.repaymentStatus}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        {/* Group Initiatives */}
        <h6 className="mb-3"><FontAwesomeIcon icon={faChartBar} /> Group Initiatives & Benefits</h6>
        <Row className="mb-4">
          {groupData.groupInitiatives.map((init, idx) => (
            <Col md={6} lg={3} key={idx} className="mb-3">
              <Card className="border-0 bg-light">
                <Card.Body>
                  <h6 className="mb-2">{init.initiative}</h6>
                  <p className="small text-muted mb-1">{init.scope || init.savings || init.frequency}</p>
                  <Badge bg="info">{init.members} members benefit</Badge>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Challenges & Mitigation */}
        <h6 className="mb-3">Group Challenges & Mitigation Strategies</h6>
        <Row className="mb-4">
          {groupData.groupChallenges.map((challenge, idx) => (
            <Col md={4} key={idx} className="mb-3">
              <Card className="border-0">
                <Card.Body>
                  <p className="mb-2 fw-bold small">{challenge.issue}</p>
                  <p className="small text-muted mb-2">
                    <strong>Impact:</strong> {challenge.impact}
                  </p>
                  <p className="small mb-0">
                    <strong>Mitigation:</strong> {challenge.mitigation}
                  </p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Support & Resources */}
        <h6 className="mb-3"><FontAwesomeIcon icon={faLeaf} /> FPO/JLG Support Services</h6>
        <Row>
          <Col md={4} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <h6 className="mb-2">Financial Support</h6>
                <ul className="small list-unstyled">
                  <li>✓ Group loan guarantee</li>
                  <li>✓ Flexible repayment terms</li>
                  <li>✓ Lower interest rates</li>
                  <li>✓ Collective borrowing strength</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <h6 className="mb-2">Operational Support</h6>
                <ul className="small list-unstyled">
                  <li>✓ Record keeping assistance</li>
                  <li>✓ Training programs</li>
                  <li>✓ Regular audits</li>
                  <li>✓ Capacity building</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <h6 className="mb-2">Market Support</h6>
                <ul className="small list-unstyled">
                  <li>✓ Direct market linkage</li>
                  <li>✓ Price information updates</li>
                  <li>✓ Value addition opportunities</li>
                  <li>✓ Contract farming facilitation</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <div className="mt-4">
          <Button variant="primary" onClick={() => setShowGroupModal(true)}>
            <FontAwesomeIcon icon={faUsers} className="me-2" />
            Manage Group Members
          </Button>
          <Button variant="success" className="ms-2">
            <FontAwesomeIcon icon={faCreditCard} className="me-2" />
            Process Group Loan
          </Button>
        </div>
      </Card.Body>

      {/* Group Management Modal */}
      <Modal show={showGroupModal} onHide={() => setShowGroupModal(false)} size="lg">
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Manage Group Members</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Add New Member</Form.Label>
              <Form.Control type="text" placeholder="Member Name" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Primary Crop</Form.Label>
              <Form.Control as="select">
                <option>Select Crop</option>
                <option>Wheat</option>
                <option>Rice</option>
                <option>Maize</option>
                <option>Vegetables</option>
              </Form.Control>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Farm Size (Hectares)</Form.Label>
              <Form.Control type="number" placeholder="2.5" step="0.1" />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowGroupModal(false)}>Close</Button>
          <Button variant="primary">Add Member</Button>
        </Modal.Footer>
      </Modal>
    </Card>
  );
};

export default GroupLendingDashboard;
