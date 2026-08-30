import axios from 'axios';
import { tokenStorage } from '../utils/tokenStorage';
import { offlineStorage } from '../utils/offlineStorage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:6677/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true,
  timeout: 10000 // 10s timeout for low bandwidth detection
});

// Request interceptor to attach JWT Authorization Bearer
api.interceptors.request.use(
  (config) => {
    // Fast-fail offline check: if we explicitly know the browser is offline,
    // abort the network request immediately to prevent console errors and delays.
    if (typeof navigator !== 'undefined' && !navigator.onLine && config.method === 'get') {
      const controller = new AbortController();
      config.signal = controller.signal;
      controller.abort('OFFLINE_FAST_FALLBACK');
    }

    const token = tokenStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with IndexedDB caching for offline / low-bandwidth resilience
api.interceptors.response.use(
  async (response) => {
    // Cache GET request responses in IndexedDB for offline access
    if (response.config.method === 'get' && response.data) {
      const cacheKey = `${response.config.url}?${JSON.stringify(response.config.params || {})}`;
      try {
        await offlineStorage.set(cacheKey, response.data);
      } catch (e) {
        console.warn('[Cache] Could not cache to IndexedDB:', e);
      }
    }
    return response;
  },
  async (error) => {
    // If unauthorized, redirect to login
    if (error.response && error.response.status === 401) {
      if (!window.location.pathname.includes('/login')) {
        tokenStorage.clearAll();
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    // Network / offline error recovery: check if we have a cached copy in IndexedDB
    const isOfflineFastFallback = axios.isCancel(error) && error.message === 'OFFLINE_FAST_FALLBACK';
    const isNetworkError = !error.response || error.code === 'ECONNABORTED' || error.message === 'Network Error' || isOfflineFastFallback;
    
    if (isNetworkError && error.config && error.config.method === 'get') {
      const cacheKey = `${error.config.url}?${JSON.stringify(error.config.params || {})}`;
      try {
        const cachedData = await offlineStorage.get(cacheKey);
        if (cachedData) {
          console.info(`[Offline] Serving cached data from IndexedDB for: ${error.config.url}`);
          return {
            data: cachedData,
            status: 200,
            statusText: 'OK (from IndexedDB cache)',
            headers: {},
            config: error.config,
            isOffline: true
          };
        }
      } catch (cacheErr) {
        console.warn('[Offline] Failed to retrieve from IndexedDB:', cacheErr);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
