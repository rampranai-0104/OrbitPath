import api from './api';
import coordinatorStore from '../offline/coordinatorStore';
import networkStatus from '../offline/networkStatus';

export const interactionService = {
  getInteractions: async (studentId = null) => {
    if (!networkStatus.isOnline()) {
      return await coordinatorStore.getInteractions(studentId);
    }

    try {
      const params = studentId ? { studentId } : {};
      const response = await api.get('/interactions', { params });
      if (Array.isArray(response.data)) {
        await coordinatorStore.saveInteractions(response.data);
      }
      return response.data;
    } catch (err) {
      console.warn('[interactionService] API failed, reading from IndexedDB:', err.message);
      return await coordinatorStore.getInteractions(studentId);
    }
  },

  createInteraction: async (data) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.post('/interactions', data);
    return response.data;
  },

  getInteractionById: async (id) => {
    const response = await api.get(`/interactions/${id}`);
    return response.data;
  },

  updateInteraction: async (id, data) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.put(`/interactions/${id}`, data);
    return response.data;
  },

  deleteInteraction: async (id) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.delete(`/interactions/${id}`);
    return response.data;
  }
};

export default interactionService;
