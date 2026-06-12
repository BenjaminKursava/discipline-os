import api from '@/lib/api'

export const tasksApi = {
  list: (params = {}) =>
    api.get('/tasks', { params }).then((r) => r.data.data),

  create: (payload) => api.post('/tasks', payload).then((r) => r.data.task),

  update: ({ id, ...payload }) =>
    api.put(`/tasks/${id}`, payload).then((r) => r.data.task),

  remove: (id) => api.delete(`/tasks/${id}`).then((r) => r.data),

  complete: (id) => api.post(`/tasks/${id}/complete`).then((r) => r.data.task),
  reset: (id) => api.post(`/tasks/${id}/reset`).then((r) => r.data.task),
  duplicate: (id) => api.post(`/tasks/${id}/duplicate`).then((r) => r.data.task),
  moveTomorrow: (id) =>
    api.post(`/tasks/${id}/move-tomorrow`).then((r) => r.data.task),
  archive: (id) => api.post(`/tasks/${id}/archive`).then((r) => r.data),
  updateProgress: ({ id, progress_pct }) =>
    api.patch(`/tasks/${id}/progress`, { progress_pct }).then((r) => r.data.task),
}

export const categoriesApi = {
  list: () => api.get('/categories').then((r) => r.data.data),
}
