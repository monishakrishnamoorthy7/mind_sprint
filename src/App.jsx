import { useState } from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import './App.css'
import FarmerDashboard from './components/FarmerDashboard'
import BankerDashboard from './components/BankerDashboard'
import FarmerSignup from './components/FarmerSignup'
import BankerSignup from './components/BankerSignup'
import LoginModal from './components/LoginModal'

function App() {
  const [userType, setUserType] = useState(null)
  const [currentPage, setCurrentPage] = useState('login') // 'login', 'farmer-signup', 'banker-signup', 'farmer-dashboard', 'banker-dashboard'
  const [currentLanguage, setCurrentLanguage] = useState('en')
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [loginUserType, setLoginUserType] = useState(null)

  const handleLogout = () => {
    setUserType(null)
    setCurrentPage('login')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userType')
    localStorage.removeItem('isLoggedIn')
  }

  const handleLoginClick = (type) => {
    setLoginUserType(type)
    setShowLoginModal(true)
  }

  const handleLoginSuccess = () => {
    setUserType(loginUserType)
    setCurrentPage(loginUserType === 'farmer' ? 'farmer-dashboard' : 'banker-dashboard')
    setShowLoginModal(false)
  }

  const handleFarmerSignupComplete = (formData) => {
    console.log('Farmer registered:', formData)
    setUserType('farmer')
    setCurrentPage('farmer-dashboard')
  }

  const handleBankerSignupComplete = (formData) => {
    console.log('Banker registered:', formData)
    setUserType('banker')
    setCurrentPage('banker-dashboard')
  }

  const handleLanguageChange = (language) => {
    setCurrentLanguage(language)
  }

  // Login Screen
  if (currentPage === 'login') {
    return (
      <>
        <div className="login-container">
          {/* Animated Background */}
          <div className="login-background">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
          </div>

          {/* Main Content */}
          <div className="login-content">
            {/* Header */}
            <div className="login-header mb-5">
              <div className="logo-circle">
                <i className="fas fa-leaf"></i>
              </div>
              <h1 className="display-4 fw-bold mt-4">Agro Credex</h1>
              <p className="lead text-muted mt-2">Smart Agricultural Credit Solutions</p>
            </div>

            {/* Portal Cards */}
            <div className="row g-4 mb-5" style={{ maxWidth: '900px', margin: '0 auto' }}>
              {/* Farmer Portal */}
              <div className="col-md-6">
                <div className="portal-card farmer-card">
                  <div className="portal-icon farmer-icon">
                    <i className="fas fa-seedling"></i>
                  </div>
                  <h3 className="mt-3 mb-2">For Farmers</h3>
                  <p className="text-muted small mb-4">Access agricultural credit with ease. Manage your farm finances and grow your business.</p>
                  <div className="button-group d-flex gap-2 flex-column">
                    <button 
                      onClick={() => setCurrentPage('farmer-signup')}
                      className="btn btn-success btn-lg fw-bold"
                      style={{ borderRadius: '10px', padding: '12px 30px' }}
                    >
                      <i className="fas fa-pen-fancy me-2"></i> Create Account
                    </button>
                    <button 
                      onClick={() => handleLoginClick('farmer')}
                      className="btn btn-outline-success btn-lg fw-bold"
                      style={{ borderRadius: '10px', padding: '12px 30px' }}
                    >
                      <i className="fas fa-sign-in-alt me-2"></i> Sign In
                    </button>
                  </div>
                </div>
              </div>

              {/* Banker Portal */}
              <div className="col-md-6">
                <div className="portal-card banker-card">
                  <div className="portal-icon banker-icon">
                    <i className="fas fa-university"></i>
                  </div>
                  <h3 className="mt-3 mb-2">For Bankers</h3>
                  <p className="text-muted small mb-4">Manage loan portfolios efficiently. Approve and track agricultural credit with advanced tools.</p>
                  <div className="button-group d-flex gap-2 flex-column">
                    <button 
                      onClick={() => setCurrentPage('banker-signup')}
                      className="btn btn-primary btn-lg fw-bold"
                      style={{ borderRadius: '10px', padding: '12px 30px' }}
                    >
                      <i className="fas fa-pen-fancy me-2"></i> Register Institution
                    </button>
                    <button 
                      onClick={() => handleLoginClick('banker')}
                      className="btn btn-outline-primary btn-lg fw-bold"
                      style={{ borderRadius: '10px', padding: '12px 30px' }}
                    >
                      <i className="fas fa-sign-in-alt me-2"></i> Sign In
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="features-section text-center" style={{ maxWidth: '900px', margin: '0 auto' }}>
              <h5 className="text-muted mb-4 fw-bold">Why Choose Agro Credex?</h5>
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="feature-box">
                    <i className="fas fa-bolt"></i>
                    <p className="small fw-bold mt-2">Instant KYC</p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="feature-box">
                    <i className="fas fa-chart-line"></i>
                    <p className="small fw-bold mt-2">AI Credit Scoring</p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="feature-box">
                    <i className="fas fa-handshake"></i>
                    <p className="small fw-bold mt-2">Fair Terms</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Login Modal */}
        <LoginModal
          show={showLoginModal}
          userType={loginUserType}
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </>
    )
  }

  // Farmer Signup Page
  if (currentPage === 'farmer-signup') {
    return (
      <FarmerSignup 
        onSignupComplete={handleFarmerSignupComplete}
        onLoginClick={() => setCurrentPage('login')}
        onLanguageChange={handleLanguageChange}
        currentLanguage={currentLanguage}
      />
    )
  }

  // Banker Signup Page
  if (currentPage === 'banker-signup') {
    return (
      <BankerSignup 
        onSignupComplete={handleBankerSignupComplete}
        onLoginClick={() => setCurrentPage('login')}
        onLanguageChange={handleLanguageChange}
        currentLanguage={currentLanguage}
      />
    )
  }

  // Farmer Dashboard
  if (userType === 'farmer' && currentPage === 'farmer-dashboard') {
    return <FarmerDashboard onLogout={handleLogout} />
  }

  // Banker Dashboard
  if (userType === 'banker' && currentPage === 'banker-dashboard') {
    return <BankerDashboard onLogout={handleLogout} />
  }

  return null
}

export default App
