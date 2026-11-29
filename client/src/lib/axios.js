/**
 * client/src/lib/axios.js
 * Pre-configured Axios instance.
 * Automatically attaches JWT from localStorage and handles 401 redirects.
 */
import axios from 'axios';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 60_000, // 60 s — AI endpoints can be slow
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// ─── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor: handle errors ──────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 → token expired / invalid → force logout
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }

    // Standardize error shape
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';

    const details = error.response?.data?.details || null;

    return Promise.reject({ message, details, status: error.response?.status });
  }
);

export default api;
