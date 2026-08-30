import api from './api';
import coordinatorStore from '../offline/coordinatorStore';
import networkStatus from '../offline/networkStatus';

export const alertService = {
  getAlerts: async () => {
    if (!networkStatus.isOnline()) {
      return await coordinatorStore.getAlerts();
    }

    try {
      const response = await api.get('/alerts');
      if (Array.isArray(response.data)) {
        await coordinatorStore.saveAlerts(response.data);
      }
      return response.data;
    } catch (err) {
      console.warn('[alertService] API failed, reading from IndexedDB:', err.message);
      return await coordinatorStore.getAlerts();
    }
  },

  getAlertById: async (id) => {
    const response = await api.get(`/alerts/${id}`);
    return response.data;
  },

  markAsRead: async (id) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.put(`/alerts/${id}/read`, { isRead: true });
    return response.data;
  },

  deleteAlert: async (id) => {
    if (!networkStatus.isOnline()) {
      throw new Error('This action requires an internet connection.');
    }
    const response = await api.delete(`/alerts/${id}`);
    return response.data;
  }
};

export default alertService;
