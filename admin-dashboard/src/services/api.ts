import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_ADMIN_API_URL || 'http://localhost:3000/api/admin',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Suppress errors for mock data
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Silently fail for admin endpoints - they use mock data
    // Don't log errors to console
    return Promise.reject(error);
  }
);

export default api;



