import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ==================== FARMER ENDPOINTS ====================

// Farmer Registration
export const registerFarmer = async (farmerData) => {
  try {
    const response = await apiClient.post('/farmers/register', farmerData);
    return response.data;
  } catch (error) {
      console.error('Registration API Error:', error.response?.status, error.response?.data);
      return error.response?.data || { success: false, message: error.message || 'Registration failed' };
  }
};

// Farmer Login
export const loginFarmer = async (email, password) => {
  try {
    const response = await apiClient.post('/farmers/login', { email, password });
       if (response.data?.token && response.data?.data) {
         // Persist session
         localStorage.setItem('authToken', response.data.token);
         localStorage.setItem('farmerId', response.data.data._id);
         localStorage.setItem('userType', 'farmer');
         localStorage.setItem('userEmail', response.data.data.email);
         // Attach token to apiClient for subsequent requests
         apiClient.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
    }
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Login failed' };
  }
};

  // Load auth token from storage on app start
  const savedToken = typeof localStorage !== 'undefined' ? localStorage.getItem('authToken') : null;
  if (savedToken) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
  }

  // Get current logged-in farmer via JWT
  export const getCurrentFarmer = async () => {
    try {
      const response = await apiClient.get('/farmers/me');
      return response.data;
    } catch (error) {
      console.error('Current Farmer API Error:', error.response?.status, error.response?.data);
      return error.response?.data || { success: false, message: 'Failed to fetch current farmer' };
    }
  };

// Get Farmer Profile
export const getFarmerProfile = async (farmerId) => {
  try {
    const response = await apiClient.get(`/farmers/${farmerId}`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch profile' };
  }
};

// Update Farmer Profile
export const updateFarmerProfile = async (farmerId, updateData) => {
  try {
    const response = await apiClient.put(`/farmers/${farmerId}`, updateData);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Update failed' };
  }
};

// Get All Farmers (Admin)
export const getAllFarmers = async () => {
  try {
    const response = await apiClient.get('/farmers');
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch farmers' };
  }
};

// ==================== BANKER ENDPOINTS ====================

// Banker Registration
export const registerBanker = async (bankerData) => {
  try {
    const response = await apiClient.post('/bankers/register', bankerData);
    return response.data;
  } catch (error) {
      console.error('Banker Registration API Error:', error.response?.status, error.response?.data);
      return error.response?.data || { success: false, message: error.message || 'Registration failed' };
  }
};

// Banker Login
export const loginBanker = async (email, password) => {
  try {
    const response = await apiClient.post('/bankers/login', { email, password });
    if (response.data?.token && response.data?.data) {
      // Persist session
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('bankerId', response.data.data._id);
      localStorage.setItem('userType', 'banker');
      localStorage.setItem('userEmail', response.data.data.email);
      // Attach token to apiClient for subsequent requests
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
    }
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Login failed' };
  }
};

// Get Banker Profile
export const getBankerProfile = async (bankerId) => {
  try {
    const response = await apiClient.get(`/bankers/${bankerId}`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch profile' };
  }
};

// Update Banker Profile
export const updateBankerProfile = async (bankerId, updateData) => {
  try {
    const response = await apiClient.put(`/bankers/${bankerId}`, updateData);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Update failed' };
  }
};

// Get All Bankers (Admin)
export const getAllBankers = async () => {
  try {
    const response = await apiClient.get('/bankers');
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch bankers' };
  }
};

// ==================== LOAN APPLICATION ENDPOINTS ====================

// Submit Loan Application
export const submitLoanApplication = async (loanData) => {
  try {
    const response = await apiClient.post('/loans', loanData);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Application submission failed' };
  }
};

// Get Loan Application
export const getLoanApplication = async (applicationId) => {
  try {
    const response = await apiClient.get(`/loans/${applicationId}`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch application' };
  }
};

// Get Farmer's Loan Applications
export const getFarmerLoanApplications = async (farmerId) => {
  try {
    const response = await apiClient.get(`/loans/farmer/${farmerId}`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch applications' };
  }
};

// Get Banker's Loan Applications
export const getBankerLoanApplications = async (bankerId) => {
  try {
    const response = await apiClient.get(`/loans/banker/${bankerId}`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch applications' };
  }
};

// Update Loan Application Status
export const updateLoanApplicationStatus = async (applicationId, statusData) => {
  try {
    const response = await apiClient.put(`/loans/${applicationId}/status`, statusData);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Status update failed' };
  }
};

// Get All Loan Applications (Admin)
export const getAllLoanApplications = async () => {
  try {
    const response = await apiClient.get('/loans');
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch applications' };
  }
};

// ==================== EMI PAYMENT ENDPOINTS ====================

// Process EMI Payment
export const processEMIPayment = async (loanId, paymentData) => {
  try {
    const response = await apiClient.post(`/loans/${loanId}/pay`, paymentData);
    return response.data;
  } catch (error) {
    console.error('Payment API Error:', error.response?.status, error.response?.data);
    return error.response?.data || { success: false, message: 'Payment processing failed' };
  }
};

// Get Payment History for a Loan
export const getLoanPaymentHistory = async (loanId) => {
  try {
    const response = await apiClient.get(`/loans/${loanId}/payments`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch payment history' };
  }
};

// Get All Payments for a Farmer
export const getFarmerPayments = async (farmerId) => {
  try {
    const response = await apiClient.get(`/loans/payments/farmer/${farmerId}`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch payments' };
  }
};

// Get EMI Schedule
export const getEMISchedule = async (loanId) => {
  try {
    const response = await apiClient.get(`/loans/${loanId}/emi-schedule`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch EMI schedule' };
  }
};

// ==================== CHATBOT ENDPOINTS ====================

// Send message to chatbot
export const sendChatMessage = async (message, language = 'en', context = {}) => {
  try {
    const response = await apiClient.post('/chatbot', {
      message,
      language,
      context
    });
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Chatbot request failed' };
  }
};

// Get supported languages
export const getChatbotLanguages = async () => {
  try {
    const response = await apiClient.get('/chatbot/languages');
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to fetch languages' };
  }
};

// ==================== UTILITY FUNCTIONS ====================

// Check Backend Health
export const checkBackendHealth = async () => {
  try {
    const response = await axios.get('http://localhost:5000/health');
    return response.data;
  } catch (error) {
    throw { success: false, message: 'Backend is not running' };
  }
};

// Logout
export const logout = () => {
  localStorage.removeItem('farmerId');
  localStorage.removeItem('bankerId');
  localStorage.removeItem('userType');
  localStorage.removeItem('userEmail');
};

export default apiClient;
