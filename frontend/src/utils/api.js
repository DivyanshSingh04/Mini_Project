import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', // Uses env var in production or fallback for local dev
  timeout: 20000, // Prevent requests from hanging indefinitely on cold start or unreachable backend
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercept requests and add the authorization token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercept responses to handle global errors (e.g., 401 Unauthorized)
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('auth:unauthorized'));
    } else if (error.code === 'ECONNABORTED' || !error.response) {
      error.message =
        'Server is taking too long to respond or is unreachable. Please check your connection and try again.';
    }
    return Promise.reject(error);
  }
);

export default api;
