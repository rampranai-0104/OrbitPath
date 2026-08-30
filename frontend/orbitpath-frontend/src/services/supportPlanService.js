import api from './api';
import coordinatorStore from '../offline/coordinatorStore';
import networkStatus from '../offline/networkStatus';

export const supportPlanService = {
  getSupportPlans: async (studentId = null) => {
    if (!networkStatus.isOnline()) {
      return await coordinatorStore.getSupportPlans(studentId);
    }

    try {
      const params = studentId ? { studentId } : {};
      const response = await api.get('/support-plans', { params });
      if (Array.isArray(response.data)) {
        await coordinatorStore.saveSupportPlans(response.data);
      }
      return response.data;
    } catch (err) {
      console.warn('[supportPlanService] API failed, reading from IndexedDB:', err.message);
      return await coordinatorStore.getSupportPlans(studentId);
    }
  },

  createSupportPlan: async (data) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.post('/support-plans', data);
    return response.data;
  },

  getSupportPlanById: async (id) => {
    const response = await api.get(`/support-plans/${id}`);
    return response.data;
  },

  updateSupportPlan: async (id, data) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.put(`/support-plans/${id}`, data);
    return response.data;
  },

  deleteSupportPlan: async (id) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.delete(`/support-plans/${id}`);
    return response.data;
  }
};

export default supportPlanService;
