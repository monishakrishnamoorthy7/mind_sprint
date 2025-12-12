import React, { useState } from 'react';
import { Card, Row, Col, ProgressBar, Badge, Tab, Tabs, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faSatellite, faCloud, faMobile, faShoppingCart, faLeaf, faTrophy } from '@fortawesome/free-solid-svg-icons';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, CartesianGrid, XAxis, YAxis, LineChart, Line, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const CreditScoringEngine = ({ farmerId = 'FARM-001' }) => {
  const [selectedTab, setSelectedTab] = useState('overview');

  // AI Credit Scoring Model - Non-traditional data integration
  const creditModel = {
    farmer: {
      id: farmerId,
      name: 'Rajesh Kumar',
      baseLandHolding: 2.5,
      yearsInFarming: 8
    },
    traditionalFactors: {
      loanRepaymentHistory: 90,  // % on-time payments
      savingsHistory: 75,         // savings behavior score
      assetQuality: 80,           // farm assets evaluation
      landDocumentation: 95       // land record verification
    },
    satelliteData: {
      ndvi: 0.68,                 // Normalized Difference Vegetation Index
      healthScore: 78,            // crop health from satellite imagery
      irrigationCoverage: 85,     // % of land with irrigation
      landUse: 'Optimal'          // Land use classification
    },
    weatherData: {
      rainfallPatterns: 72,       // how well farmer adapts to rainfall
      droughtResistance: 68,      // crop variety resilience
      seasonalAdherence: 82,      // follows seasonal patterns
      riskScore: 25               // weather-based risk (lower is better)
    },
    mobileUsagePatterns: {
      appEngagement: 88,          // frequency of app usage
      agriAdvisoryAcceptance: 85, // follows agricultural advisories
      informationSeeking: 80,     // seeks knowledge about crops
      digitalLiteracy: 75         // tech adoption capability
    },
    purchasePatterns: {
      inputTimeliness: 82,        // buys seeds/fertilizers on time
      supplierReliability: 78,    // works with established suppliers
      costOptimization: 72,       // manages inputs cost-effectively
      inventoryManagement: 80     // maintains good stock management
    },
    harvestData: {
      lastHarvestYield: 4200,     // kg per hectare
      expectedYield: 4500,        // kg per hectare target
      yieldConsistency: 85,       // variance in yields
      marketLinkage: 88           // direct market access
    }
  };

  // Calculate composite credit score using weighted algorithm
  const calculateCreditScore = () => {
    const weights = {
      traditional: 0.25,
      satellite: 0.20,
      weather: 0.15,
      mobile: 0.15,
      purchase: 0.10,
      harvest: 0.15
    };

    const avgTraditional = Object.values(creditModel.traditionalFactors).reduce((a, b) => a + b) / Object.keys(creditModel.traditionalFactors).length;
    const avgSatellite = (creditModel.satelliteData.healthScore + creditModel.satelliteData.irrigationCoverage) / 2;
    const avgWeather = (100 - creditModel.weatherData.riskScore + creditModel.weatherData.seasonalAdherence) / 2;
    const avgMobile = Object.values(creditModel.mobileUsagePatterns).reduce((a, b) => a + b) / Object.keys(creditModel.mobileUsagePatterns).length;
    const avgPurchase = Object.values(creditModel.purchasePatterns).reduce((a, b) => a + b) / Object.keys(creditModel.purchasePatterns).length;
    const avgHarvest = (creditModel.harvestData.yieldConsistency + creditModel.harvestData.marketLinkage) / 2;

    const compositeScore = Math.round(
      avgTraditional * weights.traditional +
      avgSatellite * weights.satellite +
      avgWeather * weights.weather +
      avgMobile * weights.mobile +
      avgPurchase * weights.purchase +
      avgHarvest * weights.harvest
    );

    return compositeScore;
  };

  const creditScore = calculateCreditScore();

  // Risk categorization
  const getRiskCategory = (score) => {
    if (score >= 80) return { level: 'Low Risk', color: 'success', emoji: '✓' };
    if (score >= 70) return { level: 'Medium Risk', color: 'warning', emoji: '!' };
    if (score >= 60) return { level: 'Moderate Risk', color: 'info', emoji: '⚠' };
    return { level: 'High Risk', color: 'danger', emoji: '✗' };
  };

  const riskInfo = getRiskCategory(creditScore);

  // Loan recommendation based on AI scoring
  const getLoanRecommendation = (score) => {
    if (score >= 80) return { amount: 500000, tenure: 24, interest: 6.5, recommended: true };
    if (score >= 70) return { amount: 300000, tenure: 18, interest: 8.0, recommended: true };
    if (score >= 60) return { amount: 150000, tenure: 12, interest: 9.5, recommended: true };
    return { amount: 50000, tenure: 6, interest: 12.0, recommended: false };
  };

  const loanRec = getLoanRecommendation(creditScore);

  const radarData = [
    { category: 'Repayment History', value: creditModel.traditionalFactors.loanRepaymentHistory },
    { category: 'Crop Health', value: creditModel.satelliteData.healthScore },
    { category: 'Weather Resilience', value: 100 - creditModel.weatherData.riskScore },
    { category: 'Digital Engagement', value: creditModel.mobileUsagePatterns.appEngagement },
    { category: 'Purchase Habits', value: creditModel.purchasePatterns.inputTimeliness },
    { category: 'Yield Performance', value: creditModel.harvestData.yieldConsistency }
  ];

  const scoreHistory = [
    { month: 'Aug', score: 72 },
    { month: 'Sep', score: 74 },
    { month: 'Oct', score: 76 },
    { month: 'Nov', score: 79 },
    { month: 'Dec', score: 82 }
  ];

  return (
    <Card className="shadow-sm border-0">
      <Card.Header className="bg-primary text-white">
        <Card.Title className="mb-0">
          <FontAwesomeIcon icon={faChartLine} className="me-2" />
          AI-Based Credit Scoring Engine
        </Card.Title>
      </Card.Header>

      <Card.Body>
        <Tabs activeKey={selectedTab} onSelect={(k) => setSelectedTab(k)} className="mb-4">
          {/* Overview Tab */}
          <Tab eventKey="overview" title="Score Overview">
            <div className="mt-4">
              <Row className="mb-4">
                <Col lg={4} className="text-center">
                  <div className="mb-3">
                    <h1 className="text-primary display-4 fw-bold">{creditScore}</h1>
                    <p className="text-muted">Composite Credit Score</p>
                  </div>
                  <Badge bg={riskInfo.color} className="fs-6 p-3 mb-3">
                    {riskInfo.emoji} {riskInfo.level}
                  </Badge>
                </Col>

                <Col lg={8}>
                  <h6 className="mb-3">Score Distribution by Data Source</h6>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Traditional Factors (25%)</span>
                      <strong>85</strong>
                    </small>
                    <ProgressBar now={85} variant="primary" className="mb-3" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Satellite/Crop Data (20%)</span>
                      <strong>82</strong>
                    </small>
                    <ProgressBar now={82} variant="info" className="mb-3" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Weather Patterns (15%)</span>
                      <strong>75</strong>
                    </small>
                    <ProgressBar now={75} variant="warning" className="mb-3" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Mobile Usage (15%)</span>
                      <strong>83</strong>
                    </small>
                    <ProgressBar now={83} variant="success" className="mb-3" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Purchase Patterns (10%)</span>
                      <strong>78</strong>
                    </small>
                    <ProgressBar now={78} variant="secondary" className="mb-3" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Harvest Data (15%)</span>
                      <strong>86</strong>
                    </small>
                    <ProgressBar now={86} variant="success" className="mb-3" />
                  </div>
                </Col>
              </Row>

              <Alert variant="info" className="mt-4">
                <h6 className="mb-2"><FontAwesomeIcon icon={faTrophy} /> Loan Recommendation</h6>
                <Row>
                  <Col md={6}>
                    <p className="mb-1"><strong>Approved Amount:</strong> ₹{loanRec.amount.toLocaleString()}</p>
                    <p className="mb-1"><strong>Tenure:</strong> {loanRec.tenure} months</p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-1"><strong>Interest Rate:</strong> {loanRec.interest}% p.a.</p>
                    <p className="mb-0"><strong>Status:</strong> <Badge bg={loanRec.recommended ? 'success' : 'warning'}>{loanRec.recommended ? 'Approved' : 'Conditional'}</Badge></p>
                  </Col>
                </Row>
              </Alert>
            </div>
          </Tab>

          {/* Score Components Tab */}
          <Tab eventKey="components" title="Score Components">
            <div className="mt-4">
              <Row>
                <Col lg={6} className="mb-4">
                  <h6 className="mb-3"><FontAwesomeIcon icon={faLeaf} /> Traditional Factors</h6>
                  {Object.entries(creditModel.traditionalFactors).map(([key, value]) => (
                    <div key={key} className="mb-3">
                      <small className="d-flex justify-content-between mb-1">
                        <span className="text-capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <strong>{value}</strong>
                      </small>
                      <ProgressBar now={value} variant="primary" />
                    </div>
                  ))}
                </Col>

                <Col lg={6} className="mb-4">
                  <h6 className="mb-3"><FontAwesomeIcon icon={faSatellite} /> Satellite Data</h6>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Vegetation Index (NDVI)</span>
                      <strong>{(creditModel.satelliteData.ndvi * 100).toFixed(0)}</strong>
                    </small>
                    <ProgressBar now={creditModel.satelliteData.ndvi * 100} variant="success" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Crop Health Score</span>
                      <strong>{creditModel.satelliteData.healthScore}</strong>
                    </small>
                    <ProgressBar now={creditModel.satelliteData.healthScore} variant="info" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Irrigation Coverage</span>
                      <strong>{creditModel.satelliteData.irrigationCoverage}%</strong>
                    </small>
                    <ProgressBar now={creditModel.satelliteData.irrigationCoverage} variant="primary" />
                  </div>

                  <h6 className="mt-4 mb-3"><FontAwesomeIcon icon={faCloud} /> Weather Data</h6>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Rainfall Adaptation</span>
                      <strong>{creditModel.weatherData.rainfallPatterns}</strong>
                    </small>
                    <ProgressBar now={creditModel.weatherData.rainfallPatterns} variant="info" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Drought Resilience</span>
                      <strong>{creditModel.weatherData.droughtResistance}</strong>
                    </small>
                    <ProgressBar now={creditModel.weatherData.droughtResistance} variant="warning" />
                  </div>
                  <div className="mb-3">
                    <small className="d-flex justify-content-between mb-1">
                      <span>Weather Risk</span>
                      <strong>{creditModel.weatherData.riskScore}</strong>
                    </small>
                    <ProgressBar now={100 - creditModel.weatherData.riskScore} variant="success" />
                  </div>
                </Col>
              </Row>

              <Row>
                <Col lg={6} className="mb-4">
                  <h6 className="mb-3"><FontAwesomeIcon icon={faMobile} /> Mobile Usage Patterns</h6>
                  {Object.entries(creditModel.mobileUsagePatterns).map(([key, value]) => (
                    <div key={key} className="mb-3">
                      <small className="d-flex justify-content-between mb-1">
                        <span className="text-capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <strong>{value}</strong>
                      </small>
                      <ProgressBar now={value} variant="info" />
                    </div>
                  ))}
                </Col>

                <Col lg={6} className="mb-4">
                  <h6 className="mb-3"><FontAwesomeIcon icon={faShoppingCart} /> Purchase Patterns</h6>
                  {Object.entries(creditModel.purchasePatterns).map(([key, value]) => (
                    <div key={key} className="mb-3">
                      <small className="d-flex justify-content-between mb-1">
                        <span className="text-capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <strong>{value}</strong>
                      </small>
                      <ProgressBar now={value} variant="success" />
                    </div>
                  ))}
                </Col>
              </Row>
            </div>
          </Tab>

          {/* Radar Chart Tab */}
          <Tab eventKey="radar" title="Score Profile">
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="category" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar name="Score" dataKey="value" stroke="#007bff" fill="#007bff" fillOpacity={0.6} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Tab>

          {/* Trend Tab */}
          <Tab eventKey="trend" title="Score Trend">
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={scoreHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="score" stroke="#007bff" strokeWidth={2} name="Credit Score" />
                </LineChart>
              </ResponsiveContainer>
              <Alert variant="success" className="mt-3">
                <strong>Trend:</strong> Your credit score has improved by 10 points over 5 months. Continue maintaining good repayment habits and increasing digital engagement!
              </Alert>
            </div>
          </Tab>

          {/* Data Sources Tab */}
          <Tab eventKey="sources" title="Data Sources">
            <div className="mt-4">
              <h6 className="mb-3">Integrated Data Sources & APIs</h6>
              <div className="list-group">
                <div className="list-group-item">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="mb-1">Agri Stack (NDVI, Land Records, Soil Health)</h6>
                      <p className="text-muted small mb-0">Real-time satellite imagery & verified land data</p>
                    </div>
                    <Badge bg="success">Active</Badge>
                  </div>
                </div>
                <div className="list-group-item">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="mb-1">Weather API (Rainfall, Temperature, Drought Index)</h6>
                      <p className="text-muted small mb-0">Historical & forecasted weather patterns</p>
                    </div>
                    <Badge bg="success">Active</Badge>
                  </div>
                </div>
                <div className="list-group-item">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="mb-1">Mobile & Transaction Data</h6>
                      <p className="text-muted small mb-0">App usage patterns & purchase transactions</p>
                    </div>
                    <Badge bg="success">Active</Badge>
                  </div>
                </div>
                <div className="list-group-item">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="mb-1">Market Price API</h6>
                      <p className="text-muted small mb-0">Real-time crop pricing & market linkage</p>
                    </div>
                    <Badge bg="success">Active</Badge>
                  </div>
                </div>
                <div className="list-group-item">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="mb-1">Bank Transaction History</h6>
                      <p className="text-muted small mb-0">Loan repayment & savings behavior</p>
                    </div>
                    <Badge bg="success">Active</Badge>
                  </div>
                </div>
              </div>
            </div>
          </Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
};

export default CreditScoringEngine;
