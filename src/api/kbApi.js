import api from './axios';

export const kbApi = {
  getArticles: async (params = {}) => {
    const res = await api.get('/kb', { params });
    return res.data;
  },

  getArticleBySlug: async (slug) => {
    const res = await api.get(`/kb/${slug}`);
    return res.data;
  },

  rateHelpful: async (slug) => {
    const res = await api.post(`/kb/${slug}/helpful`);
    return res.data;
  },

  createArticle: async (articleData) => {
    const res = await api.post('/kb', articleData);
    return res.data;
  },

  updateArticle: async (id, articleData) => {
    const res = await api.put(`/kb/${id}`, articleData);
    return res.data;
  },

  deleteArticle: async (id) => {
    const res = await api.delete(`/kb/${id}`);
    return res.data;
  },
};
