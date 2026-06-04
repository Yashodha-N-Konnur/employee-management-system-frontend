import axios from 'axios'
import { toast } from 'react-toastify'

const TOKEN_KEY = 'ems_token'

// Centralized Axios instance
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
})

// ── Request Interceptor: Attach JWT Token ─────────────────────────────
api.interceptors.request.use(
  (config) => {

    const token = localStorage.getItem(TOKEN_KEY)

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },

  (error) => Promise.reject(error)
)

// ── Response Interceptor: Handle Global Errors ───────────────────────
api.interceptors.response.use(

  (response) => response,

  (error) => {

    if (error.response?.status === 401) {

      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem('ems_user')

      toast.error('Session expired. Please login again.')

      window.location.href = '/login'
    }

    return Promise.reject(error)
  }
)

export default api