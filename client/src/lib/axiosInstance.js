/**
 * axiosInstance.js
 *
 * Pre-configured Axios instance that points to our Express backend.
 * All API calls from the frontend should use this instance instead of
 * raw fetch/axios so we get:
 *   - Consistent base URL
 *   - Automatic JWT token attachment (added in Step 2 auth setup)
 *   - Centralized error handling
 *
 * Usage: import api from '../lib/axiosInstance'
 *        api.get('/listings')
 */

import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Request interceptor — attaches the Supabase JWT token to every outgoing
 * request if the user is logged in. This will be wired up properly in Step 2.
 */
api.interceptors.request.use(
  (config) => {
    // Retrieve the session token from localStorage (Supabase stores it there)
    const token = localStorage.getItem('sb-access-token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

/**
 * Response interceptor — handles global errors like 401 Unauthorized.
 * We'll expand this in Step 2 to auto-redirect to login on token expiry.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — will redirect to login in Step 2
      console.warn('Unauthorized request. Please log in.')
    }
    return Promise.reject(error)
  }
)

export default api
