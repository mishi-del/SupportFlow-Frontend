import api from './axios';

export const ticketApi = {
  createTicket: async (ticketData) => {
    const res = await api.post('/tickets', ticketData);
    return res.data;
  },

  getTickets: async (params = {}) => {
    const res = await api.get('/tickets', { params });
    return res.data;
  },

  getTicketById: async (id) => {
    const res = await api.get(`/tickets/${id}`);
    return res.data;
  },

  getMessages: async (id, after = null) => {
    const res = await api.get(`/tickets/${id}/messages`, {
      params: after ? { after } : {},
    });
    return res.data;
  },

  addMessage: async (id, text, attachments = []) => {
    const res = await api.post(`/tickets/${id}/messages`, { text, attachments });
    return res.data;
  },

  closeTicket: async (id) => {
    const res = await api.put(`/tickets/${id}/close`);
    return res.data;
  },

  reopenTicket: async (id, reason = '') => {
    const res = await api.put(`/tickets/${id}/reopen`, { reason });
    return res.data;
  },

  escalateTicket: async (id, reason = '') => {
    const res = await api.post(`/tickets/${id}/escalate`, { reason });
    return res.data;
  },

  submitReview: async (reviewData) => {
    const res = await api.post('/reviews', reviewData);
    return res.data;
  },
};
