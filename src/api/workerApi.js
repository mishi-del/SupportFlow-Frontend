import api from './axios';

export const workerApi = {
  getRequests: async (params = {}) => {
    const res = await api.get('/tickets', { params });
    return res.data;
  },

  acceptRequest: async (id) => {
    const res = await api.post(`/workers/requests/${id}/accept`);
    return res.data;
  },

  rejectRequest: async (id, note = '') => {
    const res = await api.post(`/workers/requests/${id}/reject`, { note });
    return res.data;
  },

  updateStatus: async (id, nextStatus, note = '') => {
    const res = await api.put(`/workers/requests/${id}/status`, {
      nextStatus,
      note,
    });
    return res.data;
  },

  updatePriority: async (id, priority) => {
    const res = await api.put(`/workers/requests/${id}/priority`, { priority });
    return res.data;
  },

  getReviews: async (workerId) => {
    const res = await api.get(`/reviews/worker/${workerId}`);
    return res.data;
  },
};
