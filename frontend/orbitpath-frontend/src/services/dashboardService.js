import api from './api';
import coordinatorStore from '../offline/coordinatorStore';
import networkStatus from '../offline/networkStatus';
import tokenStorage from '../utils/tokenStorage';

export const dashboardService = {
  getStats: async () => {
    const coordinator = tokenStorage.getCoordinator();
    const coordinatorId = coordinator?._id || 'default';

    if (!networkStatus.isOnline()) {
      console.info('[dashboardService] Offline mode: loading stats from IndexedDB');
      const cached = await coordinatorStore.getDashboardStats(coordinatorId);
      if (cached) return cached;
    }

    try {
      const response = await api.get('/dashboard/stats');
      if (response.data) {
        await coordinatorStore.saveDashboardStats(response.data, coordinatorId);
      }
      return response.data;
    } catch (err) {
      console.warn('[dashboardService] API failed, reading from IndexedDB:', err.message);
      const cached = await coordinatorStore.getDashboardStats(coordinatorId);
      if (cached) return cached;
      throw err;
    }
  }
};

export default dashboardService;
