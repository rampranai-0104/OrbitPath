import api from './api';
import coordinatorStore from '../offline/coordinatorStore';
import networkStatus from '../offline/networkStatus';
import tokenStorage from '../utils/tokenStorage';
import syncManager from '../offline/syncManager';

export const coordinatorService = {
  getProfile: async () => {
    const coordinator = tokenStorage.getCoordinator();
    const coordinatorId = coordinator?._id || 'me';

    if (!networkStatus.isOnline()) {
      const cached = await coordinatorStore.getDashboardStats(coordinatorId);
      if (cached?.profile) return cached.profile;
      if (coordinator) return coordinator;
    }

    try {
      const response = await api.get('/coordinator/profile');
      return response.data;
    } catch (err) {
      if (coordinator) return coordinator;
      throw err;
    }
  },

  getStudents: async (params = {}) => {
    const coordinator = tokenStorage.getCoordinator();
    const coordinatorId = coordinator?._id;

    // If offline, directly return IndexedDB cached student records
    if (!networkStatus.isOnline()) {
      console.info('[coordinatorService] Offline mode: loading students from IndexedDB');
      return await coordinatorStore.getAssignedStudents(coordinatorId, params);
    }

    try {
      const response = await api.get('/coordinator/students', { params });
      const students = response.data;

      // Update IndexedDB cache
      if (Array.isArray(students)) {
        await coordinatorStore.saveAssignedStudents(students, coordinatorId);
        await syncManager.setSyncMetadata('students', coordinatorId, new Date().toISOString(), 'success');
      }

      return students;
    } catch (err) {
      console.warn('[coordinatorService] API fetch failed, falling back to IndexedDB:', err.message);
      return await coordinatorStore.getAssignedStudents(coordinatorId, params);
    }
  },

  getStudentById: async (id) => {
    if (!networkStatus.isOnline()) {
      console.info(`[coordinatorService] Offline mode: loading student ${id} from IndexedDB`);
      const cached = await coordinatorStore.getStudentById(id);
      if (cached) return cached;
    }

    try {
      const response = await api.get(`/coordinator/students/${id}`);
      if (response.data) {
        await coordinatorStore.upsertStudents([response.data]);
      }
      return response.data;
    } catch (err) {
      console.warn(`[coordinatorService] Fetch failed for student ${id}, checking IndexedDB:`, err.message);
      const cached = await coordinatorStore.getStudentById(id);
      if (cached) return cached;
      throw err;
    }
  }
};

export default coordinatorService;
