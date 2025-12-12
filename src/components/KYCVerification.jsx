import React, { useState } from 'react';
import { Card, Row, Col, Badge, Button, Alert, Modal, Form, ProgressBar, Table } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faTimesCircle, faClock, faIdCard, faMapMarkerAlt, faLeaf, faPaperclip, faShield } from '@fortawesome/free-solid-svg-icons';

const KYCVerification = () => {
  const [showDocUpload, setShowDocUpload] = useState(false);

  // Mock KYC data from Aadhar + Agri Stack integration
  const kycData = {
    aadharVerification: {
      aadharId: '****-****-4892',
      verificationDate: '2024-10-15',
      status: 'Verified',
      verifiedBy: 'UIDAI',
      okyDetails: {
        name: 'Rajesh Kumar',
        fatherName: 'Krishan Kumar',
        dob: '1978-05-22',
        age: 46,
        gender: 'Male',
        address: 'Village Bhagat, Patiala, Punjab'
      }
    },
    agriStackIntegration: {
      farmerId: 'FARM-001-2024',
      soilHealthCardId: 'SHC-PB-2024-0015',
      soilHealthStatus: 'Verified',
      cropSowingRegistry: 'Active',
      landRecordStatus: 'Verified',
      consentStatus: 'Given'
    },
    documentVerification: {
      landPossessionCertificate: { status: 'Verified', verificationDate: '2024-10-15', daysValid: 365 },
      soilHealthCard: { status: 'Verified', verificationDate: '2024-09-20', daysValid: 365 },
      cropSowingRegistration: { status: 'Verified', verificationDate: '2024-10-01', daysValid: 365 },
      bankPassbook: { status: 'Verified', verificationDate: '2024-10-10', daysValid: 180 },
      identityProof: { status: 'Verified', verificationDate: '2024-10-15', daysValid: 365 },
      addressProof: { status: 'Verified', verificationDate: '2024-10-15', daysValid: 365 }
    },
    consentAndApprovals: {
      dataSharing: { status: 'Approved', date: '2024-10-01', expiryDate: '2025-10-01' },
      creditReporting: { status: 'Approved', date: '2024-10-01', expiryDate: '2025-10-01' },
      marketplaceLinkage: { status: 'Approved', date: '2024-10-01', expiryDate: '2025-10-01' },
      weatherAlerts: { status: 'Approved', date: '2024-10-01', expiryDate: '2025-10-01' }
    },
    riskAssessment: {
      identityRisk: 'Low',
      addressVerification: 'Verified',
      fraudCheckPassed: true,
      sanctions: 'None',
      pep: 'Not Listed'
    }
  };

  // Calculate KYC completion percentage
  const calculateKYCCompletion = () => {
    let completedSteps = 0;
    let totalSteps = 0;

    // Count Aadhar
    totalSteps++;
    if (kycData.aadharVerification.status === 'Verified') completedSteps++;

    // Count Agri Stack
    totalSteps++;
    if (kycData.agriStackIntegration.landRecordStatus === 'Verified') completedSteps++;

    // Count documents
    totalSteps += Object.keys(kycData.documentVerification).length;
    completedSteps += Object.values(kycData.documentVerification).filter(d => d.status === 'Verified').length;

    // Count consents
    totalSteps += Object.keys(kycData.consentAndApprovals).length;
    completedSteps += Object.values(kycData.consentAndApprovals).filter(c => c.status === 'Approved').length;

    return Math.round((completedSteps / totalSteps) * 100);
  };

  const kycCompletion = calculateKYCCompletion();

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Verified':
      case 'Approved':
        return <Badge bg="success"><FontAwesomeIcon icon={faCheckCircle} /> {status}</Badge>;
      case 'Pending':
        return <Badge bg="warning"><FontAwesomeIcon icon={faClock} /> {status}</Badge>;
      case 'Rejected':
        return <Badge bg="danger"><FontAwesomeIcon icon={faTimesCircle} /> {status}</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  return (
    <Card className="shadow-sm border-0">
      <Card.Header className="bg-success text-white">
        <Card.Title className="mb-0">
          <FontAwesomeIcon icon={faShield} className="me-2" />
          Instant KYC Verification via Aadhar & Agri Stack
        </Card.Title>
      </Card.Header>

      <Card.Body>
        {/* KYC Completion Progress */}
        <Alert variant="info" className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <strong>KYC Completion Status</strong>
            <span className="fs-6">{kycCompletion}%</span>
          </div>
          <ProgressBar now={kycCompletion} label={`${kycCompletion}% Complete`} variant="success" />
        </Alert>

        {/* Overall Status */}
        <Row className="mb-4">
          <Col lg={3} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-success mb-2">
                  <FontAwesomeIcon icon={faCheckCircle} size="lg" />
                </h5>
                <p className="mb-1 fw-bold">KYC Status</p>
                <Badge bg="success" className="fs-6">Verified</Badge>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-info mb-2">
                  <FontAwesomeIcon icon={faShield} size="lg" />
                </h5>
                <p className="mb-1 fw-bold">Risk Assessment</p>
                <Badge bg="success" className="fs-6">Low Risk</Badge>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-warning mb-2">
                  <FontAwesomeIcon icon={faPaperclip} size="lg" />
                </h5>
                <p className="mb-1 fw-bold">Documents</p>
                <Badge bg="success" className="fs-6">6/6 Verified</Badge>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} className="mb-3">
            <Card className="text-center border-0 bg-light">
              <Card.Body>
                <h5 className="text-primary mb-2">
                  <FontAwesomeIcon icon={faLeaf} size="lg" />
                </h5>
                <p className="mb-1 fw-bold">Agri Stack</p>
                <Badge bg="success" className="fs-6">Integrated</Badge>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Aadhar Verification */}
        <div className="mb-4 p-3 bg-light rounded">
          <h6 className="mb-3"><FontAwesomeIcon icon={faIdCard} /> Aadhar Verification</h6>
          <Row>
            <Col md={4} className="mb-2">
              <p className="text-muted small mb-1">Aadhar ID</p>
              <p className="fw-bold">{kycData.aadharVerification.aadharId}</p>
            </Col>
            <Col md={4} className="mb-2">
              <p className="text-muted small mb-1">Verification Date</p>
              <p className="fw-bold">{kycData.aadharVerification.verificationDate}</p>
            </Col>
            <Col md={4} className="mb-2">
              <p className="text-muted small mb-1">Status</p>
              <p className="fw-bold">{getStatusBadge(kycData.aadharVerification.status)}</p>
            </Col>
          </Row>

          <hr className="my-3" />
          <h6 className="mb-2">Personal Information from Aadhar (OKY Data)</h6>
          <Row>
            <Col md={6} className="small mb-2">
              <p className="text-muted mb-1">Full Name</p>
              <p className="fw-bold">{kycData.aadharVerification.okyDetails.name}</p>
            </Col>
            <Col md={6} className="small mb-2">
              <p className="text-muted mb-1">Date of Birth</p>
              <p className="fw-bold">{kycData.aadharVerification.okyDetails.dob} (Age: {kycData.aadharVerification.okyDetails.age})</p>
            </Col>
            <Col md={6} className="small mb-2">
              <p className="text-muted mb-1">Father's Name</p>
              <p className="fw-bold">{kycData.aadharVerification.okyDetails.fatherName}</p>
            </Col>
            <Col md={6} className="small mb-2">
              <p className="text-muted mb-1">Gender</p>
              <p className="fw-bold">{kycData.aadharVerification.okyDetails.gender}</p>
            </Col>
            <Col md={12} className="small mb-2">
              <p className="text-muted mb-1"><FontAwesomeIcon icon={faMapMarkerAlt} /> Address</p>
              <p className="fw-bold">{kycData.aadharVerification.okyDetails.address}</p>
            </Col>
          </Row>
        </div>

        {/* Agri Stack Integration */}
        <div className="mb-4 p-3 bg-light rounded">
          <h6 className="mb-3"><FontAwesomeIcon icon={faLeaf} /> Agri Stack Integration</h6>
          <Row>
            <Col md={3} className="mb-3">
              <p className="text-muted small mb-1">Farm ID</p>
              <p className="fw-bold">{kycData.agriStackIntegration.farmerId}</p>
            </Col>
            <Col md={3} className="mb-3">
              <p className="text-muted small mb-1">Soil Health Card</p>
              <p className="fw-bold">{kycData.agriStackIntegration.soilHealthCardId}</p>
            </Col>
            <Col md={3} className="mb-3">
              <p className="text-muted small mb-1">Crop Registry</p>
              <p className="fw-bold">{getStatusBadge(kycData.agriStackIntegration.cropSowingRegistry)}</p>
            </Col>
            <Col md={3} className="mb-3">
              <p className="text-muted small mb-1">Data Consent</p>
              <p className="fw-bold">{getStatusBadge(kycData.agriStackIntegration.consentStatus)}</p>
            </Col>
          </Row>
        </div>

        {/* Document Verification */}
        <div className="mb-4">
          <h6 className="mb-3"><FontAwesomeIcon icon={faPaperclip} /> Document Verification Status</h6>
          <div className="table-responsive">
            <Table hover size="sm">
              <thead className="bg-light">
                <tr>
                  <th>Document Type</th>
                  <th>Status</th>
                  <th>Verification Date</th>
                  <th>Validity (Days)</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(kycData.documentVerification).map(([key, doc]) => (
                  <tr key={key}>
                    <td className="text-capitalize">{key.replace(/([A-Z])/g, ' $1')}</td>
                    <td>{getStatusBadge(doc.status)}</td>
                    <td>{doc.verificationDate}</td>
                    <td>
                      <Badge bg={doc.daysValid > 180 ? 'success' : 'warning'}>
                        {doc.daysValid} days
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>

        {/* Consent & Approvals */}
        <div className="mb-4">
          <h6 className="mb-3"><FontAwesomeIcon icon={faShield} /> Data Sharing Consents & Approvals</h6>
          <Row>
            {Object.entries(kycData.consentAndApprovals).map(([key, consent]) => (
              <Col md={6} key={key} className="mb-3">
                <Card className="border-0 bg-light">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <p className="mb-1 fw-bold text-capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                        <small className="text-muted">
                          Approved: {consent.date} | Expires: {consent.expiryDate}
                        </small>
                      </div>
                      <Badge bg="success"><FontAwesomeIcon icon={faCheckCircle} /></Badge>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>

        {/* Risk Assessment */}
        <div className="mb-4 p-3 bg-light rounded">
          <h6 className="mb-3"><FontAwesomeIcon icon={faShield} /> Risk Assessment Summary</h6>
          <Row>
            <Col md={6} className="mb-2">
              <p className="text-muted small mb-1">Identity Verification Risk</p>
              <p className="fw-bold">
                <Badge bg={kycData.riskAssessment.identityRisk === 'Low' ? 'success' : 'warning'}>
                  {kycData.riskAssessment.identityRisk} Risk
                </Badge>
              </p>
            </Col>
            <Col md={6} className="mb-2">
              <p className="text-muted small mb-1">Address Verification</p>
              <p className="fw-bold">{getStatusBadge(kycData.riskAssessment.addressVerification)}</p>
            </Col>
            <Col md={6} className="mb-2">
              <p className="text-muted small mb-1">Fraud Check</p>
              <p className="fw-bold">
                {kycData.riskAssessment.fraudCheckPassed ? (
                  <Badge bg="success"><FontAwesomeIcon icon={faCheckCircle} /> Passed</Badge>
                ) : (
                  <Badge bg="danger"><FontAwesomeIcon icon={faTimesCircle} /> Failed</Badge>
                )}
              </p>
            </Col>
            <Col md={6} className="mb-2">
              <p className="text-muted small mb-1">Sanctions Check</p>
              <p className="fw-bold"><Badge bg="success">{kycData.riskAssessment.sanctions}</Badge></p>
            </Col>
          </Row>
        </div>

        {/* Action Buttons */}
        <div className="d-flex gap-2">
          <Button variant="success" onClick={() => setShowDocUpload(true)}>
            <FontAwesomeIcon icon={faPaperclip} className="me-2" />
            Upload Additional Documents
          </Button>
          <Button variant="info">
            <FontAwesomeIcon icon={faShield} className="me-2" />
            View Consent Records
          </Button>
        </div>
      </Card.Body>

      {/* Document Upload Modal */}
      <Modal show={showDocUpload} onHide={() => setShowDocUpload(false)}>
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>Upload Additional Documents</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Document Type</Form.Label>
              <Form.Control as="select">
                <option>Select Document Type</option>
                <option>Land Lease Deed</option>
                <option>Crop Insurance Certificate</option>
                <option>Farmer Cooperative Card</option>
                <option>Bank Statement</option>
              </Form.Control>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Upload File</Form.Label>
              <Form.Control type="file" accept=".pdf,.jpg,.png" />
              <Form.Text className="text-muted">PDF, JPG, PNG (Max 5MB)</Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDocUpload(false)}>Cancel</Button>
          <Button variant="success">Upload</Button>
        </Modal.Footer>
      </Modal>
    </Card>
  );
};

export default KYCVerification;
