import api from './api';

export const interactionService = {
  getInteractions: async (studentId = null) => {
    const params = studentId ? { studentId } : {};
    const response = await api.get('/interactions', { params });
    return response.data;
  },

  createInteraction: async (data) => {
    const response = await api.post('/interactions', data);
    return response.data;
  },

  getInteractionById: async (id) => {
    const response = await api.get(`/interactions/${id}`);
    return response.data;
  },

  updateInteraction: async (id, data) => {
    const response = await api.put(`/interactions/${id}`, data);
    return response.data;
  },

  deleteInteraction: async (id) => {
    const response = await api.delete(`/interactions/${id}`);
    return response.data;
  }
};

export default interactionService;
