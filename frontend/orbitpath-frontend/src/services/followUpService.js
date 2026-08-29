import api from './api';

export const followUpService = {
  getFollowUps: async () => {
    const response = await api.get('/followups');
    return response.data;
  },

  createFollowUp: async (data) => {
    const response = await api.post('/followups', data);
    return response.data;
  },

  getFollowUpById: async (id) => {
    const response = await api.get(`/followups/${id}`);
    return response.data;
  },

  updateFollowUp: async (id, data) => {
    const response = await api.put(`/followups/${id}`, data);
    return response.data;
  },

  deleteFollowUp: async (id) => {
    const response = await api.delete(`/followups/${id}`);
    return response.data;
  }
};

export default followUpService;
