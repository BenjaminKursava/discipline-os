import axios from 'axios'

/**
 * Central Axios instance for the Discipline OS API.
 *
 * Base URL resolves to "/api/v1" so that in development the Vite proxy
 * (see vite.config.js) forwards requests to the Laravel backend on :8000,
 * and in production they hit the same origin that serves the SPA.
 *
 * Auth: we use Sanctum token auth. The bearer token is stored in
 * localStorage and attached via the request interceptor.
 */
const TOKEN_KEY = 'dos_token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Attach bearer token to every request when present.
api.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Global 401 handling: clear token so the app can redirect to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStore.clear()
    }
    return Promise.reject(error)
  },
)

export default api
