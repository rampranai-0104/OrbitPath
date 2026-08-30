import api from './api';
import coordinatorStore from '../offline/coordinatorStore';
import networkStatus from '../offline/networkStatus';

export const followUpService = {
  getFollowUps: async () => {
    if (!networkStatus.isOnline()) {
      return await coordinatorStore.getFollowUps();
    }

    try {
      const response = await api.get('/followups');
      if (Array.isArray(response.data)) {
        await coordinatorStore.saveFollowUps(response.data);
      }
      return response.data;
    } catch (err) {
      console.warn('[followUpService] Fetch failed, reading from IndexedDB:', err.message);
      return await coordinatorStore.getFollowUps();
    }
  },

  createFollowUp: async (data) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.post('/followups', data);
    return response.data;
  },

  getFollowUpById: async (id) => {
    const response = await api.get(`/followups/${id}`);
    return response.data;
  },

  updateFollowUp: async (id, data) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.put(`/followups/${id}`, data);
    return response.data;
  },

  deleteFollowUp: async (id) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.delete(`/followups/${id}`);
    return response.data;
  }
};

export default followUpService;
