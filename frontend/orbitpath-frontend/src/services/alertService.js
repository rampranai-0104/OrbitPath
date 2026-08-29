import api from './api';

export const alertService = {
  getAlerts: async () => {
    const response = await api.get('/alerts');
    return response.data;
  },

  getAlertById: async (id) => {
    const response = await api.get(`/alerts/${id}`);
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.put(`/alerts/${id}/read`, { isRead: true });
    return response.data;
  },

  deleteAlert: async (id) => {
    const response = await api.delete(`/alerts/${id}`);
    return response.data;
  }
};

export default alertService;
