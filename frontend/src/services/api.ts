import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiry and network errors
let logoutInProgress = false; // Prevent multiple logout calls
let lastLogoutTime = 0; // Track when last logout happened

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Suppress error logging for mock data operations
    const requestUrl = error.config?.url || '';
    const isMockEndpoint = 
      requestUrl.includes('/bills') ||
      requestUrl.includes('/electricity') ||
      requestUrl.includes('/gas') ||
      requestUrl.includes('/water') ||
      requestUrl.includes('/complaints') ||
      requestUrl.includes('/status') ||
      requestUrl.includes('/requests') ||
      requestUrl.includes('/payment');
    
    // Only log errors for non-mock endpoints
    if (!isMockEndpoint && process.env.NODE_ENV === 'development') {
      console.error('API Error:', {
        message: error.message,
        code: error.code,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url,
      });
    }

    // Handle 401 errors - only logout on actual authentication errors
    // Don't logout for bill endpoints if they fail - they can use mock data
    if (error.response?.status === 401) {
      const errorMessage = error.response?.data?.message || '';
      const requestUrl = error.config?.url || '';
      
      // Check if it's a service unavailable error (gateway timeout, etc.)
      const isServiceError = 
        errorMessage.toLowerCase().includes('gateway') ||
        errorMessage.toLowerCase().includes('timeout') ||
        errorMessage.toLowerCase().includes('service unavailable') ||
        errorMessage.toLowerCase().includes('unavailable');
      
      // Check if this is a bill endpoint that can use mock data
      const isBillEndpoint = 
        requestUrl.includes('/bills') ||
        requestUrl.includes('/electricity') ||
        requestUrl.includes('/gas') ||
        requestUrl.includes('/water');
      
      // Check if it's an actual auth error (not a service error and not a bill endpoint)
      const isAuthError = 
        !isServiceError && 
        !isBillEndpoint &&
        (
          errorMessage.toLowerCase().includes('unauthorized') ||
          errorMessage.toLowerCase().includes('token') ||
          errorMessage.toLowerCase().includes('authentication') ||
          errorMessage.toLowerCase().includes('invalid') ||
          errorMessage.toLowerCase().includes('expired') ||
          errorMessage.toLowerCase().includes('jwt') ||
          errorMessage.toLowerCase().includes('no token')
        );
      
      // Only logout if it's a real auth error and we haven't logged out recently
      const now = Date.now();
      if (isAuthError && !logoutInProgress && (now - lastLogoutTime > 2000)) {
        logoutInProgress = true;
        lastLogoutTime = now;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Only redirect if not already on login page
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        // Reset flag after a delay
        setTimeout(() => {
          logoutInProgress = false;
        }, 2000);
      }
    }
    return Promise.reject(error);
  }
);

export default api;



