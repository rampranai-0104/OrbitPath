import api from './api';

export const supportPlanService = {
  getSupportPlans: async (studentId = null) => {
    const params = studentId ? { studentId } : {};
    const response = await api.get('/support-plans', { params });
    return response.data;
  },

  createSupportPlan: async (data) => {
    const response = await api.post('/support-plans', data);
    return response.data;
  },

  getSupportPlanById: async (id) => {
    const response = await api.get(`/support-plans/${id}`);
    return response.data;
  },

  updateSupportPlan: async (id, data) => {
    const response = await api.put(`/support-plans/${id}`, data);
    return response.data;
  },

  deleteSupportPlan: async (id) => {
    const response = await api.delete(`/support-plans/${id}`);
    return response.data;
  }
};

export default supportPlanService;
