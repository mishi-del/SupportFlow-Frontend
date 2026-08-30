import api from './axios';

export const adminApi = {
  getStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  getPendingWorkers: async (params = {}) => {
    const res = await api.get('/admin/workers/pending', { params });
    return res.data;
  },

  approveWorker: async (id) => {
    const res = await api.put(`/admin/workers/${id}/approve`);
    return res.data;
  },

  rejectWorker: async (id, reason = '') => {
    const res = await api.put(`/admin/workers/${id}/reject`, { reason });
    return res.data;
  },

  getUsers: async (params = {}) => {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  toggleUserStatus: async (id) => {
    const res = await api.put(`/admin/users/${id}/toggle-status`);
    return res.data;
  },

  reassignWorker: async (ticketId, workerId, note = '') => {
    const res = await api.put(`/admin/tickets/${ticketId}/reassign`, { workerId, note });
    return res.data;
  },

  getAuditLogs: async (params = {}) => {
    const res = await api.get('/admin/audit-logs', { params });
    return res.data;
  },
};
