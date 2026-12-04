import axios from 'axios';
export const BACKEND_URL = import.meta.env.VITE_API_URL;
const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hiresphere_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 Unauthorized
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect if checking /api/auth/me during initial app load
      if (!error.config.url.includes('/auth/me')) {
        // localStorage.removeItem('hiresphere_token');
      }
    }
    return Promise.reject(error);
  }
);

export default API;
