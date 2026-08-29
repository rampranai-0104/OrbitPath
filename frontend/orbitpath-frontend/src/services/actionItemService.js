import api from './api';

export const actionItemService = {
  getActionItems: async () => {
    const response = await api.get('/action-items');
    return response.data;
  },

  createActionItem: async (data) => {
    const response = await api.post('/action-items', data);
    return response.data;
  },

  getActionItemById: async (id) => {
    const response = await api.get(`/action-items/${id}`);
    return response.data;
  },

  updateActionItem: async (id, data) => {
    const response = await api.put(`/action-items/${id}`, data);
    return response.data;
  },

  deleteActionItem: async (id) => {
    const response = await api.delete(`/action-items/${id}`);
    return response.data;
  }
};

export default actionItemService;
