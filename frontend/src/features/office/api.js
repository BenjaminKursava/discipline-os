import api from '@/lib/api'

export const officeApi = {
  // Attendance
  attendanceToday: () =>
    api.get('/office/attendance/today').then((r) => r.data.attendance),
  attendanceHistory: () =>
    api.get('/office/attendance/history').then((r) => r.data.data),
  checkIn: () => api.post('/office/attendance/check-in').then((r) => r.data.attendance),
  checkOut: () => api.post('/office/attendance/check-out').then((r) => r.data.attendance),
  startBreak: (type) =>
    api.post('/office/breaks/start', { type }).then((r) => r.data.attendance),
  stopBreak: () => api.post('/office/breaks/stop').then((r) => r.data.attendance),

  // Office tasks
  tasks: () => api.get('/office/tasks').then((r) => r.data.data),
  createTask: (payload) => api.post('/office/tasks', payload).then((r) => r.data.task),
  updateTask: ({ id, ...payload }) =>
    api.put(`/office/tasks/${id}`, payload).then((r) => r.data.task),
  deleteTask: (id) => api.delete(`/office/tasks/${id}`).then((r) => r.data),
  completeTask: (id) =>
    api.post(`/office/tasks/${id}/complete`).then((r) => r.data.task),

  // Meetings
  meetings: () => api.get('/office/meetings').then((r) => r.data.data),
  createMeeting: (payload) =>
    api.post('/office/meetings', payload).then((r) => r.data.meeting),
  deleteMeeting: (id) => api.delete(`/office/meetings/${id}`).then((r) => r.data),

  // Team (manager/admin)
  team: () => api.get('/office/team').then((r) => r.data.members),
  assignTask: (payload) =>
    api.post('/office/team/assign-task', payload).then((r) => r.data.task),
  teamReport: () => api.get('/office/team/report').then((r) => r.data.report),
}
