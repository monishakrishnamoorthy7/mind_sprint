import React, { useState } from 'react';
import { Card, Row, Col, Badge, ProgressBar, Alert, Button, Modal, Form, Table } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faCalendarAlt, faCheckCircle, faClock, faTractor, faDollarSign, faLeaf, faBell } from '@fortawesome/free-solid-svg-icons';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const HarvestLinkedRepayment = ({ farmerId = 'FARM-001' }) => {
  const [showPaymentPlan, setShowPaymentPlan] = useState(false);

  const harvestData = {
    farmId: farmerId,
    currentSeason: 'Rabi 2024-25',
    expectedHarvestDate: '2025-04-15',
    harvestStatus: 'In Progress',
    daysToHarvest: 124,
    estimatedYield: 4500,
    estimatedMarketPrice: 2200,
    estimatedRevenue: 9900000,
    
    loan: {
      loanId: 'L-HARVEST-001',
      amount: 500000,
      disbursedDate: '2024-10-01',
      principalAmountRemaining: 400000,
      interestRate: 7.5,
      totalInterest: 75000,
      totalPayable: 575000,
      status: 'Active'
    },
    
    repaymentSchedule: [
      { milestone: 'Loan Disbursement', date: '2024-10-01', status: 'Completed', emiAmount: 0, dueDate: null },
      { milestone: 'Pre-Harvest (30% of harvest)', date: '2025-03-01', status: 'Pending', emiAmount: 172500, linkedTo: '30% of estimated value' },
      { milestone: 'Post-Harvest (50% of harvest)', date: '2025-05-01', status: 'Pending', emiAmount: 287500, linkedTo: '50% of estimated value' },
      { milestone: 'Final Payment (20% buffer)', date: '2025-07-01', status: 'Pending', emiAmount: 115000, linkedTo: 'Remaining balance' }
    ],
    
    harvestTracking: {
      phase: 'Harvesting',
      percentageComplete: 45,
      startDate: '2025-03-20',
      expectedEndDate: '2025-05-10',
      currentOutput: 2025, // kg
      targetOutput: 4500,  // kg
      marketPrice: 2200,   // per quintal
      currentValue: 4455000
    },
    
    paymentSimulation: [
      { week: 'Week 1', harvestedQty: 500, currentPrice: 2150, totalValue: 1075000, paymentDue: 322500 },
      { week: 'Week 2', harvestedQty: 1000, currentPrice: 2180, totalValue: 2180000, paymentDue: 654000 },
      { week: 'Week 3', harvestedQty: 1500, currentPrice: 2200, totalValue: 3300000, paymentDue: 990000 },
      { week: 'Week 4', harvestedQty: 2025, currentPrice: 2220, totalValue: 4495500, paymentDue: 1348650 },
      { week: 'Week 5', harvestedQty: 2500, currentPrice: 2250, totalValue: 5625000, paymentDue: 1687500 },
      { week: 'Week 6', harvestedQty: 3000, currentPrice: 2240, totalValue: 6720000, paymentDue: 2016000 },
    ],
    
    alerts: [
      { type: 'Info', message: 'Your harvest-linked repayment is calculated on actual yield and market price', date: '2025-03-10' },
      { type: 'Success', message: 'Pre-harvest payment of ₹1,72,500 will be triggered after harvesting 30% of expected yield', date: '2025-03-10' },
      { type: 'Warning', message: 'Current market price (₹2,200/quintal) is favorable. Monitor weather for next 20 days', date: '2025-03-15' }
    ]
  };

  return (
    <Card className="shadow-sm border-0">
      <Card.Header className="bg-success text-white">
        <Card.Title className="mb-0">
          <FontAwesomeIcon icon={faTractor} className="me-2" />
          Automated Harvest-Linked Repayment System
        </Card.Title>
      </Card.Header>

      <Card.Body>
        {/* Alerts */}
        {harvestData.alerts.map((alert, idx) => (
          <Alert key={idx} variant={alert.type === 'Info' ? 'info' : alert.type === 'Success' ? 'success' : 'warning'} className="mb-3">
            <small className="d-flex justify-content-between">
              <span>{alert.message}</span>
              <span className="text-muted">{alert.date}</span>
            </small>
          </Alert>
        ))}

        {/* Current Harvest Status */}
        <Row className="mb-4">
          <Col lg={6} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <h6 className="mb-3"><FontAwesomeIcon icon={faLeaf} /> Current Harvest Status</h6>
                <Row className="mb-3">
                  <Col md={6}>
                    <p className="text-muted small mb-1">Phase</p>
                    <p className="fw-bold">{harvestData.harvestTracking.phase}</p>
                  </Col>
                  <Col md={6}>
                    <p className="text-muted small mb-1">Progress</p>
                    <p className="fw-bold">{harvestData.harvestTracking.percentageComplete}%</p>
                  </Col>
                </Row>
                <ProgressBar 
                  now={harvestData.harvestTracking.percentageComplete} 
                  variant="success" 
                  label={`${harvestData.harvestTracking.percentageComplete}% Harvested`}
                  className="mb-3"
                />
                <Row className="small">
                  <Col md={6}>
                    <p className="text-muted mb-1">Current Output</p>
                    <p className="fw-bold">{harvestData.harvestTracking.currentOutput} kg</p>
                  </Col>
                  <Col md={6}>
                    <p className="text-muted mb-1">Target</p>
                    <p className="fw-bold">{harvestData.harvestTracking.targetOutput} kg</p>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={6} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <h6 className="mb-3"><FontAwesomeIcon icon={faDollarSign} /> Estimated Payment Value</h6>
                <Row className="mb-3">
                  <Col md={6}>
                    <p className="text-muted small mb-1">Current Market Value</p>
                    <h4 className="text-success">₹{(harvestData.harvestTracking.currentValue / 100000).toFixed(2)}L</h4>
                  </Col>
                  <Col md={6}>
                    <p className="text-muted small mb-1">Expected Full Value</p>
                    <h4 className="text-info">₹{(harvestData.estimatedRevenue / 100000).toFixed(2)}L</h4>
                  </Col>
                </Row>
                <Row className="small">
                  <Col md={6}>
                    <p className="text-muted mb-1">Current Rate</p>
                    <p className="fw-bold">₹{harvestData.harvestTracking.marketPrice}/kg</p>
                  </Col>
                  <Col md={6}>
                    <p className="text-muted mb-1">Status</p>
                    <Badge bg="success">Favorable</Badge>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Repayment Schedule */}
        <h6 className="mb-3"><FontAwesomeIcon icon={faCalendarAlt} /> Smart Repayment Schedule</h6>
        <div className="table-responsive mb-4">
          <Table hover size="sm">
            <thead className="bg-light">
              <tr>
                <th>Milestone</th>
                <th>Date</th>
                <th>EMI Amount</th>
                <th>Linked To</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {harvestData.repaymentSchedule.map((emi, idx) => (
                <tr key={idx}>
                  <td className="fw-bold">{emi.milestone}</td>
                  <td>{emi.date}</td>
                  <td className="fw-bold">₹{emi.emiAmount.toLocaleString()}</td>
                  <td className="small text-muted">{emi.linkedTo || '-'}</td>
                  <td>
                    <Badge bg={emi.status === 'Completed' ? 'success' : 'warning'}>
                      {emi.status === 'Completed' ? <FontAwesomeIcon icon={faCheckCircle} className="me-1" /> : <FontAwesomeIcon icon={faClock} className="me-1" />}
                      {emi.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        {/* Harvest Value Simulation */}
        <h6 className="mb-3"><FontAwesomeIcon icon={faChartLine} /> Payment Simulation (Weekly Tracking)</h6>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={harvestData.paymentSimulation}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis yAxisId="left" label={{ value: 'Harvest Value (₹)', angle: -90, position: 'insideLeft' }} />
            <YAxis yAxisId="right" orientation="right" label={{ value: 'Payment Due (₹)', angle: 90, position: 'insideRight' }} />
            <Tooltip formatter={(value) => `₹${(value / 100000).toFixed(2)}L`} />
            <Legend />
            <Area yAxisId="left" type="monotone" dataKey="totalValue" fill="#28a745" stroke="#28a745" fillOpacity={0.6} name="Harvest Value" />
            <Line yAxisId="right" type="monotone" dataKey="paymentDue" stroke="#007bff" strokeWidth={2} name="Payment Due" />
          </AreaChart>
        </ResponsiveContainer>

        <Alert variant="info" className="mt-3">
          <strong>How It Works:</strong> As your harvest progresses, the system tracks actual yield and market prices. Payment obligations automatically adjust based on real-time data - you pay proportionally to what you harvest and earn.
        </Alert>

        {/* Loan Details */}
        <h6 className="mb-3"><FontAwesomeIcon icon={faDollarSign} /> Loan Details</h6>
        <Row className="mb-4">
          <Col md={3} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <p className="text-muted small mb-1">Loan Amount</p>
                <h5 className="text-primary">₹{(harvestData.loan.amount / 100000).toFixed(2)}L</h5>
                <small className="text-muted">Disbursed: {harvestData.loan.disbursedDate}</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <p className="text-muted small mb-1">Interest Rate</p>
                <h5 className="text-info">{harvestData.loan.interestRate}% p.a.</h5>
                <small className="text-muted">Flexible based on harvest</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <p className="text-muted small mb-1">Total Interest</p>
                <h5 className="text-warning">₹{(harvestData.loan.totalInterest / 1000).toFixed(0)}K</h5>
                <small className="text-muted">Total Payable: ₹{(harvestData.loan.totalPayable / 100000).toFixed(2)}L</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <p className="text-muted small mb-1">Status</p>
                <h5 className="text-success">{harvestData.loan.status}</h5>
                <small className="text-muted">Remaining: ₹{(harvestData.loan.principalAmountRemaining / 100000).toFixed(2)}L</small>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Payment Options */}
        <h6 className="mb-3"><FontAwesomeIcon icon={faBell} /> Payment Options</h6>
        <Row>
          <Col md={6} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <h6 className="mb-2"><FontAwesomeIcon icon={faTractor} /> Standard Harvest-Linked</h6>
                <p className="small text-muted mb-2">Pay based on actual harvest progress and market prices. Most flexible option.</p>
                <Button variant="success" size="sm" onClick={() => setShowPaymentPlan(true)}>View Plan</Button>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6} className="mb-3">
            <Card className="border-0 bg-light">
              <Card.Body>
                <h6 className="mb-2"><FontAwesomeIcon icon={faCheckCircle} /> Fixed EMI (Post-Harvest)</h6>
                <p className="small text-muted mb-2">Pay fixed EMI after harvest completes. More predictable option.</p>
                <Button variant="info" size="sm">Switch Option</Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Timeline */}
        <h6 className="mt-4 mb-3"><FontAwesomeIcon icon={faCalendarAlt} /> Harvest Timeline</h6>
        <Card className="border-0 bg-light p-3">
          <div className="timeline">
            <div className="timeline-item mb-3">
              <div className="d-flex">
                <div className="timeline-marker text-success me-3">
                  <FontAwesomeIcon icon={faCheckCircle} size="lg" />
                </div>
                <div>
                  <p className="mb-1 fw-bold">Loan Disbursed</p>
                  <small className="text-muted">October 1, 2024 - ₹5,00,000</small>
                </div>
              </div>
            </div>

            <div className="timeline-item mb-3">
              <div className="d-flex">
                <div className="timeline-marker text-warning me-3">
                  <FontAwesomeIcon icon={faClock} size="lg" />
                </div>
                <div>
                  <p className="mb-1 fw-bold">Harvest Phase 1 (30% of yield)</p>
                  <small className="text-muted">March 1, 2025 - Payment: ₹1,72,500 (estimated)</small>
                </div>
              </div>
            </div>

            <div className="timeline-item mb-3">
              <div className="d-flex">
                <div className="timeline-marker text-primary me-3">
                  <FontAwesomeIcon icon={faClock} size="lg" />
                </div>
                <div>
                  <p className="mb-1 fw-bold">Harvest Phase 2 (50% of yield)</p>
                  <small className="text-muted">May 1, 2025 - Payment: ₹2,87,500 (estimated)</small>
                </div>
              </div>
            </div>

            <div className="timeline-item">
              <div className="d-flex">
                <div className="timeline-marker text-secondary me-3">
                  <FontAwesomeIcon icon={faClock} size="lg" />
                </div>
                <div>
                  <p className="mb-1 fw-bold">Final Settlement (20% buffer)</p>
                  <small className="text-muted">July 1, 2025 - Payment: ₹1,15,000 (estimated)</small>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </Card.Body>

      {/* Payment Plan Modal */}
      <Modal show={showPaymentPlan} onHide={() => setShowPaymentPlan(false)} size="lg">
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>Harvest-Linked Payment Plan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info">
            <strong>Smart Repayment Logic:</strong> Your monthly payments are calculated as:
            <br />
            <code>EMI = (Loan Amount × Interest Rate) × (Actual Harvest Value / Expected Revenue)</code>
          </Alert>

          <h6 className="mb-3">Payment Examples Based on Different Scenarios</h6>
          <Table striped bordered size="sm">
            <thead>
              <tr>
                <th>Harvest Scenario</th>
                <th>Total Value</th>
                <th>May EMI</th>
                <th>July EMI</th>
                <th>Sept EMI</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Best Case (5500 kg @ ₹2400)</strong></td>
                <td>₹13,20,00,000</td>
                <td>₹3,45,000</td>
                <td>₹3,45,000</td>
                <td>Completed</td>
              </tr>
              <tr>
                <td><strong>Expected (4500 kg @ ₹2200)</strong></td>
                <td>₹9,90,00,000</td>
                <td>₹2,87,500</td>
                <td>₹2,87,500</td>
                <td>Completed</td>
              </tr>
              <tr>
                <td><strong>Worst Case (3500 kg @ ₹1800)</strong></td>
                <td>₹6,30,00,000</td>
                <td>₹1,75,000</td>
                <td>₹1,75,000</td>
                <td>Completed</td>
              </tr>
            </tbody>
          </Table>

          <Alert variant="success" className="mt-3">
            <strong>Benefit:</strong> In low-yield or low-price scenarios, your repayment adjusts downward, preventing debt stress!
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPaymentPlan(false)}>Close</Button>
          <Button variant="success">Accept & Continue</Button>
        </Modal.Footer>
      </Modal>

      <style>{`
        .timeline {
          position: relative;
          padding: 10px 0;
        }
        
        .timeline-item {
          position: relative;
          padding-left: 40px;
        }
        
        .timeline-item::before {
          content: '';
          position: absolute;
          left: 10px;
          top: 25px;
          width: 2px;
          height: 50px;
          background: #dee2e6;
        }
        
        .timeline-item:last-child::before {
          display: none;
        }
        
        .timeline-marker {
          position: absolute;
          left: -10px;
          display: flex;
          align-items: center;
        }
      `}</style>
    </Card>
  );
};

export default HarvestLinkedRepayment;
