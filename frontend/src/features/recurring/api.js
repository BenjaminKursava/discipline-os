import api from '@/lib/api'

export const recurringApi = {
  list: () => api.get('/recurring-rules').then((r) => r.data.data),

  create: (payload) =>
    api.post('/recurring-rules', payload).then((r) => r.data.rule),

  update: ({ id, ...payload }) =>
    api.put(`/recurring-rules/${id}`, payload).then((r) => r.data.rule),

  remove: (id) => api.delete(`/recurring-rules/${id}`).then((r) => r.data),

  generate: (date) =>
    api.post('/recurring-rules/generate', { date }).then((r) => r.data),
}
