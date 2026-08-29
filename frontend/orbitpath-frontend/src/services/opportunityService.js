import api from './api';

export const opportunityService = {
  getOpportunities: async () => {
    const response = await api.get('/opportunities');
    return response.data;
  },

  createOpportunity: async (data) => {
    const response = await api.post('/opportunities', data);
    return response.data;
  },

  getOpportunityById: async (id) => {
    const response = await api.get(`/opportunities/${id}`);
    return response.data;
  },

  updateOpportunity: async (id, data) => {
    const response = await api.put(`/opportunities/${id}`, data);
    return response.data;
  },

  deleteOpportunity: async (id) => {
    const response = await api.delete(`/opportunities/${id}`);
    return response.data;
  }
};

export default opportunityService;
