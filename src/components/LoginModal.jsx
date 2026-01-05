import { useState } from 'react'
import { Modal, Form, Button, Alert, Spinner } from 'react-bootstrap'
import { loginFarmer, loginBanker } from '../services/api'
import BackButton from './BackButton'
import '../styles/LoginModal.css'

function LoginModal({ show, userType, onClose, onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter both email and password')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      let response
      
      // Call appropriate login API based on user type
      if (userType === 'farmer') {
        response = await loginFarmer(email, password)
      } else {
        response = await loginBanker(email, password)
      }
      
      if (response.success) {
        // Store user info in localStorage
        localStorage.setItem('userEmail', email)
        localStorage.setItem('userType', userType)
        localStorage.setItem('isLoggedIn', 'true')
        
        // Store token (IMPORTANT for authentication)
        if (response.data && response.data.token) {
          localStorage.setItem('token', response.data.token)
        }
        
        // Store user/farmer ID
        if (response.data && response.data._id) {
          localStorage.setItem('userId', response.data._id)
          if (userType === 'farmer') {
            localStorage.setItem('farmerId', response.data._id)
          } else {
            localStorage.setItem('bankerId', response.data._id)
          }
        }
        
        // Store additional info
        if (response.data && response.data.email) {
          localStorage.setItem('email', response.data.email)
        }
        if (response.data && response.data.phone) {
          localStorage.setItem('phone', response.data.phone)
        }
        
        onLoginSuccess()
        setEmail('')
        setPassword('')
      } else {
        setError(response.message || 'Login failed')
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  const userTypeDisplay = userType === 'farmer' ? 'Farmer' : 'Banking Institution'
  const userIcon = userType === 'farmer' ? 'fa-seedling' : 'fa-university'

  return (
    <Modal show={show} onHide={onClose} centered size="lg" className="login-modal">
      <Modal.Header closeButton className={userType === 'farmer' ? 'farmer-header' : 'banker-header'}>
        <div className="d-flex align-items-center w-100">
          <i className={`fas ${userIcon} me-3`}></i>
          <Modal.Title className="fw-bold">
            {userTypeDisplay} Login
          </Modal.Title>
        </div>
      </Modal.Header>

      <Modal.Body className="p-4">
        <div className="mb-3">
          <BackButton onClick={onClose} label="Back to Home" variant="outline-secondary" size="sm" />
        </div>
        
        {error && (
          <Alert variant="danger" onClose={() => setError('')} dismissible>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Email Address</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              size="lg"
              disabled={loading}
              autoFocus
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label className="fw-bold">Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              size="lg"
              disabled={loading}
            />
          </Form.Group>

          <Button
            variant={userType === 'farmer' ? 'success' : 'primary'}
            type="submit"
            size="lg"
            className="w-100 fw-bold"
            disabled={loading}
          >
            {loading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Logging in...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt me-2"></i>
                Sign In
              </>
            )}
          </Button>
        </Form>

        <div className="mt-3 text-center text-muted small">
          <p>Demo credentials:</p>
          <p>Email: demo@example.com</p>
          <p>Password: password123</p>
        </div>
      </Modal.Body>
    </Modal>
  )
}

export default LoginModal
