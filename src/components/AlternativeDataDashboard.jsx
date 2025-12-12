import React, { useState } from 'react';
import { Card, Row, Col, Badge, Alert, Tabs, Tab, ProgressBar, Table, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSatellite, faLeaf, faMapMarkerAlt, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AlternativeDataDashboard = ({ farmerId = 'FARM-001' }) => {
  const [selectedTab, setSelectedTab] = useState('overview');

  const alternativeData = {
    farmId: farmerId,
    location: {
      latitude: 30.9010,
      longitude: 75.8573,
      state: 'Punjab',
      district: 'Patiala'
    },

    // Satellite Data Integration
    satelliteData: {
      provider: 'USGS Landsat 8 + Sentinel-2',
      updateFrequency: '16-day cycle',
      lastUpdate: '2025-03-15',
      metrics: {
        ndvi: 0.68,
        ndre: 0.45,
        lai: 3.2,
        biomass: 8.5,
        soilMoisture: 65,
        landSurfaceTemp: 28.5,
        cloudCover: 15
      },
      alerts: [
        { type: 'Warning', message: 'Cloud cover 15% - next clear image in 2 days', severity: 'Low' },
        { type: 'Info', message: 'NDVI improving - healthy crop development', severity: 'None' }
      ]
    },

    // Weather Data Integration
    weatherData: {
      provider: 'IMD (Indian Meteorological Department) + NOAA',
      currentWeather: {
        temperature: 22.5,
        humidity: 58,
        pressure: 1013,
        windSpeed: 12,
        rainfall: 0,
        uvIndex: 5,
        feelsLike: 21.8
      },
      forecast: [
        { day: 'Today', high: 28, low: 18, rain: '0%', condition: 'Sunny' },
        { day: 'Tomorrow', high: 26, low: 16, rain: '5%', condition: 'Partly Cloudy' },
        { day: 'Day 3', high: 24, low: 14, rain: '20%', condition: 'Light Rain' },
        { day: 'Day 4', high: 22, low: 12, rain: '60%', condition: 'Heavy Rain' },
        { day: 'Day 5', high: 25, low: 15, rain: '0%', condition: 'Clear' }
      ],
      severeWeatherAlerts: [
        { alert: 'Hail Storm Warning', probability: '40%', startTime: '3 PM tomorrow', duration: '2-3 hours' }
      ]
    },

    // Soil Data Integration
    soilData: {
      provider: 'Soil Health Card + Remote Sensing',
      testDate: '2024-09-20',
      validity: '2025-09-20',
      metrics: {
        pH: 7.2,
        nitrogen: 240,
        phosphorus: 35,
        potassium: 185,
        organicMatter: 2.8,
        electricalConductivity: 0.45,
        zinc: 0.85,
        boron: 0.65
      },
      recommendations: [
        'Maintain current nitrogen application - levels are optimal',
        'Consider micro-nutrient fortification with Zinc and Boron',
        'Increase organic matter through crop residue management',
        'Monitor pH - current level is ideal for wheat cultivation'
      ]
    },

    // Pest & Disease Data
    pestDiseaseData: {
      provider: 'ICAR Research + Field Surveillance',
      currentRisks: [
        { pest: 'Armyworm', riskLevel: 'Low', population: '5-10/trap', controlMeasure: 'Monitor only' },
        { pest: 'Powdery Mildew', riskLevel: 'Medium', population: '10% leaf coverage', controlMeasure: 'Spray recommended' },
        { pest: 'Fruit Fly', riskLevel: 'High', population: '50+ traps', controlMeasure: 'Immediate action needed' }
      ],
      historicalData: [
        { month: 'Jan', armyworm: 3, mildew: 5, fruitFly: 2 },
        { month: 'Feb', armyworm: 5, mildew: 8, fruitFly: 8 },
        { month: 'Mar', armyworm: 8, mildew: 12, fruitFly: 20 }
      ],
      advisories: [
        'Optimal spraying window: 5-7 PM (low wind, high coverage)',
        'Use integrated pest management - reduce chemical pesticide dependence',
        'Implement pheromone traps for early pest detection'
      ]
    },

    // Market Data
    marketData: {
      provider: 'AGMARKNET + e-NAM (e-National Agricultural Market)',
      currentPrices: [
        { commodity: 'Wheat', price: 2200, unit: 'per quintal', trend: 'up', change: '+2.3%' },
        { commodity: 'Rice', price: 4500, unit: 'per quintal', trend: 'stable', change: '-0.5%' },
        { commodity: 'Maize', price: 1850, unit: 'per quintal', trend: 'down', change: '-3.1%' }
      ],
      marketHubs: [
        { hub: 'Patiala APMC', distance: '12 km', currentPrice: 2195, movement: 'Active' },
        { hub: 'Chandigarh APMC', distance: '45 km', currentPrice: 2220, movement: 'Very Active' },
        { hub: 'Delhi SAFAL', distance: '240 km', currentPrice: 2280, movement: 'Very Active' }
      ]
    },

    // Mobile & Digital Footprint
    mobileData: {
      provider: 'Telecom operators + App analytics',
      appEngagement: {
        lastLogin: '2025-03-15 08:30 AM',
        sessionDuration: '45 min',
        features: ['Crop Advisory', 'Weather', 'Market Prices', 'Loan Status'],
        frequency: 'Daily'
      },
      dataUsagePattern: [
        { service: 'Weather updates', usage: '35%', trend: 'High during monsoon' },
        { service: 'Market prices', usage: '28%', trend: 'Peaks near harvest' },
        { service: 'Agri videos', usage: '22%', trend: 'Consistent' },
        { service: 'Community forum', usage: '15%', trend: 'Growing' }
      ]
    },

    // Credit Worthiness Score from Alternative Data
    alternativeDataScore: {
      satelliteConsistency: 85,
      weatherResilience: 72,
      soilManagement: 88,
      pestControlAdherence: 79,
      marketEngagement: 82,
      digitalAdoption: 86,
      compositeScore: 82
    }
  };

  const weatherTrendData = [
    { day: 'Mar 10', temp: 24, rainfall: 0, humidity: 55 },
    { day: 'Mar 11', temp: 25, rainfall: 2, humidity: 58 },
    { day: 'Mar 12', temp: 23, rainfall: 5, humidity: 65 },
    { day: 'Mar 13', temp: 22, rainfall: 15, humidity: 72 },
    { day: 'Mar 14', temp: 20, rainfall: 25, humidity: 80 },
    { day: 'Mar 15', temp: 22, rainfall: 10, humidity: 65 }
  ];

  const pestTrendData = alternativeData.pestDiseaseData.historicalData;

  return (
    <Card className="shadow-sm border-0">
      <Card.Header className="bg-warning text-dark">
        <Card.Title className="mb-0">
          <FontAwesomeIcon icon={faSatellite} className="me-2" />
          Alternative Data Integration & Analytics
        </Card.Title>
      </Card.Header>

      <Card.Body>
        <Alert variant="success" className="mb-4">
          <strong>Data-Driven Insights:</strong> Real-time integration of satellite imagery, weather forecasts, soil data, pest monitoring, and market information to support credit decisions and farm management.
        </Alert>

        <Tabs activeKey={selectedTab} onSelect={(k) => setSelectedTab(k)} className="mb-4">
          {/* Satellite Data Tab */}
          <Tab eventKey="satellite" title="Satellite & Remote Sensing">
            <div className="mt-4">
              <Row className="mb-4">
                <Col lg={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3"><FontAwesomeIcon icon={faSatellite} /> Satellite Metrics</h6>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Vegetation Index (NDVI)</span>
                          <strong>{alternativeData.satelliteData.metrics.ndvi}</strong>
                        </small>
                        <ProgressBar now={alternativeData.satelliteData.metrics.ndvi * 100} variant="success" />
                      </div>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Red Edge Index (NDRE)</span>
                          <strong>{alternativeData.satelliteData.metrics.ndre}</strong>
                        </small>
                        <ProgressBar now={alternativeData.satelliteData.metrics.ndre * 100} variant="info" />
                      </div>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Leaf Area Index (LAI)</span>
                          <strong>{alternativeData.satelliteData.metrics.lai}</strong>
                        </small>
                        <ProgressBar now={Math.min(alternativeData.satelliteData.metrics.lai * 20, 100)} variant="primary" />
                      </div>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Soil Moisture</span>
                          <strong>{alternativeData.satelliteData.metrics.soilMoisture}%</strong>
                        </small>
                        <ProgressBar now={alternativeData.satelliteData.metrics.soilMoisture} variant="info" />
                      </div>
                    </Card.Body>
                  </Card>
                </Col>

                <Col lg={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3">Data Source Info</h6>
                      <Row className="small mb-3">
                        <Col md={6}>
                          <p className="text-muted mb-1">Provider</p>
                          <p className="fw-bold">{alternativeData.satelliteData.provider}</p>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted mb-1">Update Frequency</p>
                          <p className="fw-bold">{alternativeData.satelliteData.updateFrequency}</p>
                        </Col>
                      </Row>
                      <Row className="small">
                        <Col md={6}>
                          <p className="text-muted mb-1">Last Update</p>
                          <p className="fw-bold">{alternativeData.satelliteData.lastUpdate}</p>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted mb-1">Cloud Cover</p>
                          <Badge bg="success">{alternativeData.satelliteData.metrics.cloudCover}%</Badge>
                        </Col>
                      </Row>

                      <hr className="my-3" />
                      <h6 className="mb-2">System Alerts</h6>
                      {alternativeData.satelliteData.alerts.map((alert, idx) => (
                        <Alert key={idx} variant={alert.type === 'Warning' ? 'warning' : 'info'} className="small mb-2 py-2">
                          {alert.message}
                        </Alert>
                      ))}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Card className="border-0">
                <Card.Body>
                  <h6 className="mb-3">Biomass & Stress Tracking</h6>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={weatherTrendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Area yAxisId="left" type="monotone" dataKey="temp" fill="#FFA500" stroke="#FF8C42" fillOpacity={0.6} name="Temperature (°C)" />
                      <Area yAxisId="right" type="monotone" dataKey="rainfall" fill="#4DA6FF" stroke="#007BFF" fillOpacity={0.6} name="Rainfall (mm)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </div>
          </Tab>

          {/* Weather Data Tab */}
          <Tab eventKey="weather" title="Weather & Forecasting">
            <div className="mt-4">
              <Row className="mb-4">
                <Col md={3} className="mb-3">
                  <Card className="text-center border-0 bg-light">
                    <Card.Body>
                      <h5 className="text-info">{alternativeData.weatherData.currentWeather.temperature}°C</h5>
                      <small className="text-muted">Temperature</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3} className="mb-3">
                  <Card className="text-center border-0 bg-light">
                    <Card.Body>
                      <h5 className="text-primary">{alternativeData.weatherData.currentWeather.humidity}%</h5>
                      <small className="text-muted">Humidity</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3} className="mb-3">
                  <Card className="text-center border-0 bg-light">
                    <Card.Body>
                      <h5 className="text-warning">{alternativeData.weatherData.currentWeather.windSpeed} km/h</h5>
                      <small className="text-muted">Wind Speed</small>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3} className="mb-3">
                  <Card className="text-center border-0 bg-light">
                    <Card.Body>
                      <h5 className="text-danger">{alternativeData.weatherData.currentWeather.uvIndex}</h5>
                      <small className="text-muted">UV Index</small>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <h6 className="mb-3">5-Day Weather Forecast</h6>
              <div className="table-responsive mb-4">
                <Table striped size="sm">
                  <thead className="bg-light">
                    <tr>
                      <th>Day</th>
                      <th>High/Low</th>
                      <th>Condition</th>
                      <th>Rain Probability</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alternativeData.weatherData.forecast.map((f, idx) => (
                      <tr key={idx}>
                        <td className="fw-bold">{f.day}</td>
                        <td>{f.high}°C / {f.low}°C</td>
                        <td>{f.condition}</td>
                        <td>{f.rain}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {alternativeData.weatherData.severeWeatherAlerts.length > 0 && (
                <Alert variant="danger">
                  <strong>Severe Weather Alert:</strong>
                  {alternativeData.weatherData.severeWeatherAlerts.map((alert, idx) => (
                    <div key={idx} className="mt-2">
                      {alert.alert} - Probability: {alert.probability}, Starting: {alert.startTime}, Duration: {alert.duration}
                    </div>
                  ))}
                </Alert>
              )}
            </div>
          </Tab>

          {/* Soil Data Tab */}
          <Tab eventKey="soil" title="Soil Health & Recommendations">
            <div className="mt-4">
              <Row className="mb-4">
                <Col lg={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3"><FontAwesomeIcon icon={faLeaf} /> Soil Metrics</h6>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Nitrogen (ppm)</span>
                          <strong>{alternativeData.soilData.metrics.nitrogen}</strong>
                        </small>
                        <ProgressBar now={Math.min(alternativeData.soilData.metrics.nitrogen / 3, 100)} variant="success" />
                      </div>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Phosphorus (ppm)</span>
                          <strong>{alternativeData.soilData.metrics.phosphorus}</strong>
                        </small>
                        <ProgressBar now={Math.min(alternativeData.soilData.metrics.phosphorus, 100)} variant="info" />
                      </div>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Potassium (ppm)</span>
                          <strong>{alternativeData.soilData.metrics.potassium}</strong>
                        </small>
                        <ProgressBar now={Math.min(alternativeData.soilData.metrics.potassium / 2, 100)} variant="primary" />
                      </div>
                      <div className="mb-3">
                        <small className="d-flex justify-content-between mb-1">
                          <span>Organic Matter (%)</span>
                          <strong>{alternativeData.soilData.metrics.organicMatter}</strong>
                        </small>
                        <ProgressBar now={alternativeData.soilData.metrics.organicMatter * 20} variant="warning" />
                      </div>
                    </Card.Body>
                  </Card>
                </Col>

                <Col lg={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3">Additional Metrics</h6>
                      <Row className="small mb-3">
                        <Col md={6}>
                          <p className="text-muted mb-1">pH Level</p>
                          <p className="fw-bold">{alternativeData.soilData.metrics.pH}</p>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted mb-1">EC (dS/m)</p>
                          <p className="fw-bold">{alternativeData.soilData.metrics.electricalConductivity}</p>
                        </Col>
                      </Row>
                      <Row className="small mb-3">
                        <Col md={6}>
                          <p className="text-muted mb-1">Zinc (ppm)</p>
                          <p className="fw-bold">{alternativeData.soilData.metrics.zinc}</p>
                        </Col>
                        <Col md={6}>
                          <p className="text-muted mb-1">Boron (ppm)</p>
                          <p className="fw-bold">{alternativeData.soilData.metrics.boron}</p>
                        </Col>
                      </Row>

                      <hr className="my-3" />
                      <p className="small text-muted mb-1">Test Date: {alternativeData.soilData.testDate}</p>
                      <Badge bg="success">Valid until {alternativeData.soilData.validity}</Badge>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <h6 className="mb-3">Soil Health Recommendations</h6>
              <div className="list-group">
                {alternativeData.soilData.recommendations.map((rec, idx) => (
                  <div key={idx} className="list-group-item">
                    <FontAwesomeIcon icon={faCheckCircle} className="text-success me-2" />
                    {rec}
                  </div>
                ))}
              </div>
            </div>
          </Tab>

          {/* Pest & Disease Tab */}
          <Tab eventKey="pest" title="Pest & Disease Monitoring">
            <div className="mt-4">
              <h6 className="mb-3">Current Risk Assessment</h6>
              <div className="table-responsive mb-4">
                <Table hover size="sm">
                  <thead className="bg-light">
                    <tr>
                      <th>Pest/Disease</th>
                      <th>Risk Level</th>
                      <th>Current Population</th>
                      <th>Control Measure</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alternativeData.pestDiseaseData.currentRisks.map((risk, idx) => (
                      <tr key={idx}>
                        <td className="fw-bold">{risk.pest}</td>
                        <td>
                          <Badge bg={risk.riskLevel === 'High' ? 'danger' : risk.riskLevel === 'Medium' ? 'warning' : 'success'}>
                            {risk.riskLevel}
                          </Badge>
                        </td>
                        <td>{risk.population}</td>
                        <td className="small">{risk.controlMeasure}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              <h6 className="mb-3">Historical Pest Trends</h6>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={pestTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="armyworm" fill="#FF8C42" name="Armyworm" />
                  <Bar dataKey="mildew" fill="#9DC3E6" name="Powdery Mildew" />
                  <Bar dataKey="fruitFly" fill="#F4B084" name="Fruit Fly" />
                </BarChart>
              </ResponsiveContainer>

              <h6 className="mt-4 mb-3">Expert Advisories</h6>
              <div className="list-group">
                {alternativeData.pestDiseaseData.advisories.map((advisory, idx) => (
                  <div key={idx} className="list-group-item">
                    <FontAwesomeIcon icon={faLeaf} className="text-warning me-2" />
                    {advisory}
                  </div>
                ))}
              </div>
            </div>
          </Tab>

          {/* Market Data Tab */}
          <Tab eventKey="market" title="Market Intelligence">
            <div className="mt-4">
              <h6 className="mb-3">Current Commodity Prices</h6>
              <div className="table-responsive mb-4">
                <Table hover size="sm">
                  <thead className="bg-light">
                    <tr>
                      <th>Commodity</th>
                      <th>Price</th>
                      <th>Trend</th>
                      <th>Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alternativeData.marketData.currentPrices.map((price, idx) => (
                      <tr key={idx}>
                        <td className="fw-bold">{price.commodity}</td>
                        <td>₹{price.price}/{price.unit}</td>
                        <td>
                          <Badge bg={price.trend === 'up' ? 'success' : price.trend === 'down' ? 'danger' : 'secondary'}>
                            {price.trend.toUpperCase()}
                          </Badge>
                        </td>
                        <td className={price.trend === 'up' ? 'text-success' : price.trend === 'down' ? 'text-danger' : ''}>
                          {price.change}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              <h6 className="mb-3">Nearby Market Hubs</h6>
              <Row>
                {alternativeData.marketData.marketHubs.map((hub, idx) => (
                  <Col md={4} key={idx} className="mb-3">
                    <Card className="border-0 bg-light">
                      <Card.Body>
                        <h6 className="mb-2">{hub.hub}</h6>
                        <p className="small text-muted mb-2">
                          <FontAwesomeIcon icon={faMapMarkerAlt} /> {hub.distance}
                        </p>
                        <p className="mb-1"><strong>₹{hub.currentPrice}/quintal</strong></p>
                        <Badge bg="success">{hub.movement}</Badge>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          </Tab>

          {/* Alternative Data Score Tab */}
          <Tab eventKey="score" title="Alternative Data Credit Score">
            <div className="mt-4">
              <Row className="mb-4">
                <Col lg={6} className="mb-3">
                  <Card className="text-center border-0 bg-light">
                    <Card.Body>
                      <h1 className="text-primary display-4 fw-bold">{alternativeData.alternativeDataScore.compositeScore}</h1>
                      <p className="text-muted">Alternative Data Score</p>
                      <Badge bg="success">Strong Performer</Badge>
                    </Card.Body>
                  </Card>
                </Col>

                <Col lg={6} className="mb-3">
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="mb-3">Score Components</h6>
                      {Object.entries(alternativeData.alternativeDataScore).filter(([k]) => k !== 'compositeScore').map(([key, value]) => (
                        <div key={key} className="mb-3">
                          <small className="d-flex justify-content-between mb-1">
                            <span className="text-capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                            <strong>{value}</strong>
                          </small>
                          <ProgressBar now={value} variant={value >= 80 ? 'success' : value >= 70 ? 'info' : 'warning'} />
                        </div>
                      ))}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Alert variant="info">
                <strong>Impact on Credit Decision:</strong> The alternative data score significantly strengthens the farmer's credit profile, even without traditional credit history. A score of 82 indicates strong repayment capacity and agricultural resilience.
              </Alert>
            </div>
          </Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
};

export default AlternativeDataDashboard;
