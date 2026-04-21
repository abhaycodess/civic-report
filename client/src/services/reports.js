import api from './api'

export const reportsService = {
  getAll: (params) => api.get('/reports', { params }),

  getById: (id) => api.get(`/reports/${id}`),

  create: (formData) =>
    api.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updateStatus: (id, status, adminNotes) =>
    api.patch(`/reports/${id}/status`, { status, adminNotes }),

  upvote: (id) => api.post(`/reports/${id}/upvote`),

  addComment: (id, text) => api.post(`/reports/${id}/comment`, { text }),

  delete: (id) => api.delete(`/reports/${id}`),
}

export const adminService = {
  getAnalytics: () => api.get('/admin/analytics'),
  getReports: (params) => api.get('/admin/reports', { params }),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUser: (id) => api.patch(`/admin/users/${id}/toggle`),
}
