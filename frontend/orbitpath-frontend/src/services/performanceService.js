import api from './api';

export const performanceService = {
  getStudentPerformance: async (studentId) => {
    const response = await api.get(`/performance/student/${studentId}`);
    return response.data;
  },

  getCenterOverview: async (centerId) => {
    const response = await api.get(`/performance/center/${centerId}`);
    return response.data;
  }
};

export default performanceService;
