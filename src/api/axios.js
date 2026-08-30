import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('supportflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle global responses & unauthorized redirects
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const currentPath = window.location.pathname;
      if (
        !currentPath.includes('/login') &&
        !currentPath.includes('/signup') &&
        !currentPath.includes('/forgot-password') &&
        !currentPath.includes('/verify-otp') &&
        !currentPath.includes('/reset-password')
      ) {
        localStorage.removeItem('supportflow_token');
        localStorage.removeItem('supportflow_user');
        window.location.href = '/login?session_expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
