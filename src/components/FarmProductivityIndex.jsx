import React, { useState } from 'react';
import { Card, Row, Col, Badge, Alert, Tab, Tabs, ProgressBar, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartColumn, faSatellite, faDroplet, faThermometerHalf, faLeaf, faTint } from '@fortawesome/free-solid-svg-icons';
import { BarChart, Bar, LineChart, Line, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';

const FarmProductivityIndex = ({ farmerId = 'FARM-001' }) => {
  const [selectedTab, setSelectedTab] = useState('overview');

  const farmProductivity = {
    farmId: farmerId,
    farmName: 'Kumar Wheat Farm',
    location: 'Patiala, Punjab',
    currentProductivity: {
      currentYield: 4200,
      targetYield: 4500,
      yieldPercentage: 93,
      benchmark: 4100,
      status: 'Above Average'
    },
    productivityIndex: {
      overall: 78,
      soilHealth: 82,
      waterManagement: 75,
      cropHealth: 80,
      weatherAdaptation: 70,
      pestControl: 85,
      practicesAdherence: 76
    },
    satelliteMetrics: {
      ndvi: 0.68,
      ndvi30DayChange: '+0.05',
      ndviStatus: 'Improving',
      leafAreaIndex: 3.2,
      biomass: 8.5,
      stressIndex: 0.15,
      stressLevel: 'Low'
    },
    weatherData: {
      monthlyRainfall: 45,
      expectedRainfall: 50,
      soilMoisture: 65,
      optimalMoisture: 70,
      temperature: 22,
      optimalTemp: 20,
      humidity: 58
    },
    soilMetrics: {
      nitrogen: 240,
      nitrogen30DayTrend: '+15',
      phosphorus: 35,
      potassium: 185,
      ph: 7.2,
      organicMatter: 2.8,
      soilHealth: 'Good'
    },
    riskAssessment: {
      overallRisk: 15,
      riskLevel: 'Low',
      diseaseRisk: 10,
      pestRisk: 20,
      weatherRisk: 18,
      marketRisk: 12,
      waterStressRisk: 8
    },
    recommendations: [
      { priority: 'High', recommendation: 'Increase nitrogen application by 20% in next cycle based on soil NPK levels', action: 'Schedule' },
      { priority: 'Medium', recommendation: 'Monitor humidity levels - pest risk increases above 70%', action: 'Set Alert' },
      { priority: 'Low', recommendation: 'Consider crop rotation with legumes to improve soil health', action: 'Discuss' }
    ]
  };

  const yieldTrendData = [
    { season: 'S1-2023', yield: 3800, target: 4200, rainfall: 420 },
    { season: 'W1-2023', yield: 4100, target: 4200, rainfall: 580 },
    { season: 'S2-2023', yield: 3950, target: 4200, rainfall: 380 },
    { season: 'W2-2023', yield: 4200, target: 4300, rainfall: 620 },
    { season: 'S1-2024', yield: 4100, target: 4400, rainfall: 450 },
    { season: 'W2-2024', yield: 4200, target: 4500, rainfall: 610 },
  ];

  const monthlyMetricsData = [
    { month: 'Jan', ndvi: 0.55, moisture: 68, disease: 5, pest: 8 },
    { month: 'Feb', ndvi: 0.60, moisture: 65, disease: 6, pest: 12 },
    { month: 'Mar', ndvi: 0.65, moisture: 62, disease: 8, pest: 15 },
    { month: 'Apr', ndvi: 0.68, moisture: 70, disease: 4, pest: 10 },
    { month: 'May', ndvi: 0.71, moisture: 72, disease: 3, pest: 8 },
    { month: 'Jun', ndvi: 0.68, moisture: 75, disease: 7, pest: 18 },
  ];

  const getRiskColor = (value) => {
    if (value <= 10) return 'success';
    if (value <= 20) return 'info';
    if (value <= 40) return 'warning';
    return 'danger';
  };

  return (
    <Card className="shadow-sm border-0">
      <Card.Header className="bg-info text-white">
        <Card.Title className="mb-0">
          <FontAwesomeIcon icon={faChartColumn} className="me-2" />
          Farm Productivity Index & Risk Assessment
        </Card.Title>
      </Card.Header>

      <Card.Body>
        <Tabs activeKey={selectedTab} onSelect={(k) => setSelectedTab(k)} className="mb-4">
          {/* Overview Tab */}
          <Tab eventKey="overview" title="Productivity Overview">
            <div className="mt-4">
              <Row className="mb-4">
                <Col lg={4} className="mb-3">
                  <Card className="text-center border-0 bg-light">
                    <Card.Body>
                      <h1 className="text-info display-4 fw-bold">{farmProductivity.productivityIndex.overall}</h1>
                      <p className="text-muted mb-0">Overall Productivity Index</p>
                      <Badge bg="success" className="mt-2">Good Performance</Badge>
                    </Card.Body>
                  </Card>
                </Col>

                <Col lg={4} className="mb-3">
                  <Card className="text-center border-0 bg-light">
                    <Card.Body>
                      <h1 className="text-success display-4 fw-bold">{farmProductivity.currentProductivity.yieldPercentage}%</h1>
                      <p className="text-muted mb-0">of Target Yield</p>
                      <small className="text-success">Kg/Hectare: {farmProductivity.currentProductivity.currentYield}</small>
                    </Card.Body>
                  </Card>
                </Col>

                <Col lg={4} className="mb-3">
                  <Card className="text-center border-0 bg-light">
                    <Card.Body>
                      <h1 className="text-warning display-4 fw-bold">{farmProductivity.riskAssessment.overallRisk}%</h1>
                      <p className="text-muted mb-0">Overall Risk</p>
                      <Badge bg="success">Low Risk</Badge>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Alert variant="success" className="mb-4">
                <strong>Status:</strong> Your farm is performing above benchmark yield with {farmProductivity.currentProductivity.yieldPercentage}% of target yield achieved. Soil health and pest management are strong areas.
              </Alert>

              <h6 className="mb-3">Productivity Index Components</h6>
              <Row>
                {Object.entries(farmProductivity.productivityIndex).filter(([k]) => k !== 'overall').map(([key, value]) => (
                  <Col md={6} lg={4} key={key} className="mb-3">
                    <Card className="border-0 bg-light">
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <small className="text-capitalize fw-bold">{key.replace(/([A-Z])/g, ' $1')}</small>
                          <strong>{value}</strong>
                        </div>
                        <ProgressBar 
                          now={value} 
                          variant={value >= 80 ? 'success' : value >= 70 ? 'info' : 'warning'}
                          className="progress-sm"
                        />
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          </Tab>

          {/* Yield Trend Tab */}
          <Tab eventKey="yield" title="Yield Trends">
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={350}>
                <ComposedChart data={yieldTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="season" />
                  <YAxis yAxisId="left" label={{ value: 'Yield (kg/ha)', angle: -90, position: 'insideLeft' }} />
                  <YAxis yAxisId="right" orientation="right" label={{ value: 'Rainfall (mm)', angle: 90, position: 'insideRight' }} />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="yield" fill="#17a2b8" name="Actual Yield" radius={[8, 8, 0, 0]} />
                  <Line yAxisId="left" type="monotone" dataKey="target" stroke="#28a745" strokeWidth={2} name="Target Yield" />
                  <Line yAxisId="right" type="monotone" dataKey="rainfall" stroke="#007bff" strokeWidth={2} strokeDasharray="5 5" name="Rainfall" />
                </ComposedChart>
              </ResponsiveContainer>
              <Alert variant="info" className="mt-3">
                <strong>Trend:</strong> Your yield has been consistently approaching the target. Rainfall correlation shows that adequate water availability in W2-2024 helped achieve the target yield.
              </Alert>
            </div>
          </Tab>

          {/* Satellite Data Tab */}
          <Tab eventKey="satellite" title="Satellite Metrics">
            <div className="mt-4">
              <Row className="mb-4">
                <Col md={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3"><FontAwesomeIcon icon={faSatellite} /> Vegetation Index (NDVI)</h6>
                      <Row>
                        <Col md={6}>
                          <p className="text-muted small mb-1">Current NDVI</p>
                          <h4 className="text-info">{farmProductivity.satelliteMetrics.ndvi}</h4>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted small mb-1">30-Day Change</p>
                          <p className="text-success fw-bold">{farmProductivity.satelliteMetrics.ndvi30DayChange}</p>
                        </Col>
                      </Row>
                      <Badge bg={farmProductivity.satelliteMetrics.ndviStatus === 'Improving' ? 'success' : 'warning'}>
                        {farmProductivity.satelliteMetrics.ndviStatus}
                      </Badge>
                      <p className="text-muted small mt-2 mb-0">
                        Higher NDVI indicates healthier crops. Your farm shows improving vegetation health.
                      </p>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3"><FontAwesomeIcon icon={faLeaf} /> Crop Stress Index</h6>
                      <Row>
                        <Col md={6}>
                          <p className="text-muted small mb-1">Stress Index</p>
                          <h4 className="text-success">{farmProductivity.satelliteMetrics.stressIndex}</h4>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted small mb-1">Level</p>
                          <Badge bg="success">{farmProductivity.satelliteMetrics.stressLevel}</Badge>
                        </Col>
                      </Row>
                      <p className="text-muted small mt-2 mb-0">
                        Lower values indicate healthier crops. Your farm shows excellent stress resilience.
                      </p>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3"><FontAwesomeIcon icon={faLeaf} /> Leaf Area Index</h6>
                      <Row>
                        <Col md={6}>
                          <p className="text-muted small mb-1">LAI Value</p>
                          <h4 className="text-primary">{farmProductivity.satelliteMetrics.leafAreaIndex}</h4>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted small mb-1">Status</p>
                          <Badge bg="success">Optimal</Badge>
                        </Col>
                      </Row>
                      <p className="text-muted small mt-2 mb-0">
                        Indicates the ratio of leaf area to ground area. Healthy crop canopy development.
                      </p>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3"><FontAwesomeIcon icon={faLeaf} /> Biomass Accumulation</h6>
                      <Row>
                        <Col md={6}>
                          <p className="text-muted small mb-1">Biomass</p>
                          <h4 className="text-success">{farmProductivity.satelliteMetrics.biomass} t/ha</h4>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted small mb-1">Trend</p>
                          <Badge bg="success">Increasing</Badge>
                        </Col>
                      </Row>
                      <p className="text-muted small mt-2 mb-0">
                        Good biomass accumulation supports higher yields and soil carbon sequestration.
                      </p>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          </Tab>

          {/* Environmental Data Tab */}
          <Tab eventKey="environment" title="Weather & Soil">
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyMetricsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" domain={[0, 1]} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="ndvi" stroke="#17a2b8" strokeWidth={2} name="NDVI" />
                  <Line yAxisId="right" type="monotone" dataKey="moisture" stroke="#007bff" strokeWidth={2} name="Soil Moisture (%)" />
                </LineChart>
              </ResponsiveContainer>

              <Row className="mt-4">
                <Col md={6} className="mb-3">
                  <h6 className="mb-3"><FontAwesomeIcon icon={faTint} /> Water Management</h6>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Current Soil Moisture</span>
                          <strong>{farmProductivity.weatherData.soilMoisture}%</strong>
                        </small>
                        <ProgressBar now={farmProductivity.weatherData.soilMoisture} variant="info" />
                      </div>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Monthly Rainfall</span>
                          <strong>{farmProductivity.weatherData.monthlyRainfall}mm / {farmProductivity.weatherData.expectedRainfall}mm Expected</strong>
                        </small>
                        <ProgressBar 
                          now={(farmProductivity.weatherData.monthlyRainfall / farmProductivity.weatherData.expectedRainfall) * 100} 
                          variant="success" 
                        />
                      </div>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6} className="mb-3">
                  <h6 className="mb-3"><FontAwesomeIcon icon={faThermometerHalf} /> Temperature & Humidity</h6>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <Row className="mb-3">
                        <Col md={6}>
                          <p className="text-muted small mb-1">Temperature</p>
                          <h5 className="text-warning">{farmProductivity.weatherData.temperature}°C</h5>
                          <small className="text-muted">Optimal: {farmProductivity.weatherData.optimalTemp}°C</small>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted small mb-1">Humidity</p>
                          <h5 className="text-info">{farmProductivity.weatherData.humidity}%</h5>
                          <small className="text-muted">Monitor for pests</small>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <h6 className="mt-4 mb-3"><FontAwesomeIcon icon={faDroplet} /> Soil Health Metrics</h6>
              <Card className="border-0 bg-light">
                <Card.Body>
                  <Row>
                    <Col md={3} className="mb-3">
                      <p className="text-muted small mb-1">Nitrogen (ppm)</p>
                      <h5 className="text-success">{farmProductivity.soilMetrics.nitrogen}</h5>
                      <small className="text-muted">30-Day: {farmProductivity.soilMetrics.nitrogen30DayTrend}</small>
                    </Col>
                    <Col md={3} className="mb-3">
                      <p className="text-muted small mb-1">Phosphorus (ppm)</p>
                      <h5 className="text-info">{farmProductivity.soilMetrics.phosphorus}</h5>
                    </Col>
                    <Col md={3} className="mb-3">
                      <p className="text-muted small mb-1">Potassium (ppm)</p>
                      <h5 className="text-primary">{farmProductivity.soilMetrics.potassium}</h5>
                    </Col>
                    <Col md={3} className="mb-3">
                      <p className="text-muted small mb-1">pH Level</p>
                      <h5 className="text-secondary">{farmProductivity.soilMetrics.ph}</h5>
                      <small className="text-muted">Optimal: 7.0-7.5</small>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <p className="text-muted small mb-1">Organic Matter</p>
                      <ProgressBar now={farmProductivity.soilMetrics.organicMatter * 10} label={`${farmProductivity.soilMetrics.organicMatter}%`} variant="success" />
                    </Col>
                    <Col md={6}>
                      <p className="text-muted small mb-1">Overall Soil Health</p>
                      <Badge bg="success">{farmProductivity.soilMetrics.soilHealth}</Badge>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </div>
          </Tab>

          {/* Risk Assessment Tab */}
          <Tab eventKey="risk" title="Risk Assessment">
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { name: 'Disease', risk: farmProductivity.riskAssessment.diseaseRisk },
                  { name: 'Pest', risk: farmProductivity.riskAssessment.pestRisk },
                  { name: 'Weather', risk: farmProductivity.riskAssessment.weatherRisk },
                  { name: 'Water Stress', risk: farmProductivity.riskAssessment.waterStressRisk },
                  { name: 'Market', risk: farmProductivity.riskAssessment.marketRisk }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="risk" fill="#dc3545" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>

              <Row className="mt-4">
                {Object.entries(farmProductivity.riskAssessment).filter(([k]) => k !== 'overallRisk' && k !== 'riskLevel').map(([key, value]) => (
                  <Col md={6} lg={4} key={key} className="mb-3">
                    <Card className="border-0">
                      <Card.Body>
                        <small className="d-flex justify-content-between align-items-center mb-2">
                          <span className="fw-bold text-capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                          <Badge bg={getRiskColor(value)}>{value}%</Badge>
                        </small>
                        <ProgressBar now={value} variant={getRiskColor(value)} />
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          </Tab>

          {/* Recommendations Tab */}
          <Tab eventKey="recommendations" title="Recommendations">
            <div className="mt-4">
              <Alert variant="info">
                <strong>AI-Powered Recommendations</strong>
                <p className="mb-0">Based on satellite data, weather patterns, soil metrics, and historical performance</p>
              </Alert>

              {farmProductivity.recommendations.map((rec, idx) => (
                <Card key={idx} className="mb-3 border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <div className="d-flex align-items-center mb-2">
                          <Badge bg={rec.priority === 'High' ? 'danger' : rec.priority === 'Medium' ? 'warning' : 'info'}>
                            {rec.priority} Priority
                          </Badge>
                        </div>
                        <p className="mb-0">{rec.recommendation}</p>
                      </div>
                      <Button variant="outline-primary" size="sm" className="ms-2">{rec.action}</Button>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          </Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
};

export default FarmProductivityIndex;
