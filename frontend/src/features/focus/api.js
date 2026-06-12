import api from '@/lib/api'

export const distractionsApi = {
  list: () => api.get('/distractions').then((r) => r.data.data),
  report: () => api.get('/distractions/report').then((r) => r.data),
  start: (source) => api.post('/distractions/start', { source }).then((r) => r.data.distraction),
  stop: () => api.post('/distractions/stop').then((r) => r.data.distraction),
  manual: (payload) => api.post('/distractions/manual', payload).then((r) => r.data.distraction),
  remove: (id) => api.delete(`/distractions/${id}`).then((r) => r.data),
}

export const focusApi = {
  current: () => api.get('/focus/current').then((r) => r.data.session),
  today: () => api.get('/focus/today').then((r) => r.data),
  start: (payload) => api.post('/focus/start', payload).then((r) => r.data.session),
  stop: (payload) => api.post('/focus/stop', payload).then((r) => r.data.session),
}

/** Human-readable labels for distraction sources. */
export const SOURCE_LABELS = {
  instagram: 'Instagram Reels',
  youtube_shorts: 'YouTube Shorts',
  facebook: 'Facebook',
  netflix: 'Netflix',
  browsing: 'Random browsing',
  social_media: 'Social media',
  other: 'Other',
}
