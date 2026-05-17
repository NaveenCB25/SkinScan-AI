/**
 * api.js — Configured Axios instance
 * Automatically attaches JWT token from localStorage to every request.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // Proxied to http://localhost:5000/api via Vite config
  timeout: 60000,  // 60s timeout for AI analysis calls
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach Bearer token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('skinscan_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 globally (token expired / invalid)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale auth and reload to trigger redirect to login
      localStorage.removeItem('skinscan_token');
      localStorage.removeItem('skinscan_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
