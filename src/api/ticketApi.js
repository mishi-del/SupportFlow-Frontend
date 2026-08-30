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

  addMessage: async (id, text) => {
    const res = await api.post(`/tickets/${id}/messages`, { text });
    return res.data;
  },

  submitReview: async (id, reviewData) => {
    const res = await api.post(`/tickets/${id}/review`, reviewData);
    return res.data;
  },

  getTicketReview: async (id) => {
    const res = await api.get(`/tickets/${id}/review`);
    return res.data;
  },
};
