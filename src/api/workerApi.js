import api from './axios';

export const workerApi = {
  getRequests: async (params = {}) => {
    const res = await api.get('/workers/requests', { params });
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

  getReviews: async (workerId = 'me') => {
    const res = await api.get(`/workers/${workerId}/reviews`);
    return res.data;
  },
};
