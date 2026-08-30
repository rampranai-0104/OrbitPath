// IndexedDB offline storage utility for low-bandwidth and offline support

const DB_NAME = 'OrbitPathDB';
const DB_VERSION = 1;
const STORE_NAME = 'api_cache';

const openDB = () => {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser environment'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

export const offlineStorage = {
  /**
   * Save an API response or dataset to IndexedDB
   */
  set: async (key, data) => {
    try {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put({
          key,
          data,
          cachedAt: Date.now()
        });

        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.warn('[IndexedDB] Cache write failed:', e);
      return false;
    }
  },

  /**
   * Retrieve cached data from IndexedDB
   */
  get: async (key) => {
    try {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);

        req.onsuccess = () => {
          if (req.result) {
            resolve(req.result.data);
          } else {
            resolve(null);
          }
        };

        req.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.warn('[IndexedDB] Cache read failed:', e);
      return null;
    }
  },

  /**
   * Clear all cached data
   */
  clear: async () => {
    try {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.warn('[IndexedDB] Cache clear failed:', e);
      return false;
    }
  }
};

export default offlineStorage;
