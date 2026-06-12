import api from '@/lib/api'

/** All auth-related API calls live here. */
export const authApi = {
  register: (payload) =>
    api.post('/auth/register', payload).then((r) => r.data),

  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),

  logout: () => api.post('/auth/logout').then((r) => r.data),

  me: () => api.get('/auth/me').then((r) => r.data.user),

  forgotPassword: (email) =>
    api.post('/auth/forgot-password', { email }).then((r) => r.data),

  resetPassword: (payload) =>
    api.post('/auth/reset-password', payload).then((r) => r.data),

  resendVerification: () =>
    api.post('/auth/email/resend').then((r) => r.data),
}
