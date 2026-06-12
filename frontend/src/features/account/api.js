import api from '@/lib/api'

export const accountApi = {
  updateProfile: (payload) =>
    api.put('/profile', payload).then((r) => r.data.user),

  uploadAvatar: (file) => {
    const form = new FormData()
    form.append('avatar', file)
    return api
      .post('/profile/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.user)
  },

  getSettings: () => api.get('/settings').then((r) => r.data.settings),

  updateSettings: (payload) =>
    api.put('/settings', payload).then((r) => r.data.settings),
}
