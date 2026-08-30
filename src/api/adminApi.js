import api from './axios';

export const adminApi = {
  getStats: async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  },

  getWorkerRequests: async (status = 'all') => {
    const res = await api.get('/admin/worker-requests', {
      params: { status },
    });
    return res.data;
  },

  approveWorker: async (id) => {
    const res = await api.post(`/admin/workers/${id}/approve`);
    return res.data;
  },

  rejectWorker: async (id) => {
    const res = await api.post(`/admin/workers/${id}/reject`);
    return res.data;
  },

  getUsers: async (params = {}) => {
    const res = await api.get('/admin/users', { params });
    return res.data;
  },

  toggleUserActive: async (id) => {
    const res = await api.put(`/admin/users/${id}/toggle-active`);
    return res.data;
  },
};
