import api from './api';

export const coordinatorService = {
  getProfile: async () => {
    const response = await api.get('/coordinator/profile');
    return response.data;
  },

  getStudents: async (params = {}) => {
    const response = await api.get('/coordinator/students', { params });
    return response.data;
  },

  getStudentById: async (id) => {
    const response = await api.get(`/coordinator/students/${id}`);
    return response.data;
  }
};

export default coordinatorService;
