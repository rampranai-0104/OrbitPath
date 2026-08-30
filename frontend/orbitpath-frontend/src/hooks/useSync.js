import { useState, useEffect, useCallback, useRef } from 'react';
import syncManager from '../offline/syncManager';
import networkStatus from '../offline/networkStatus';
import tokenStorage from '../utils/tokenStorage';

export const useSync = () => {
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [syncError, setSyncError] = useState(null);
  const isOnlineRef = useRef(networkStatus.isOnline());

  useEffect(() => {
    // 1. On mount: immediately load lastSyncedAt from IndexedDB syncMetadata
    const loadSavedSyncMetadata = async () => {
      try {
        const user = tokenStorage.getUser();
        const coord = tokenStorage.getCoordinator();
        const userId = coord?._id || user?._id || user?.id || 'default';
        const resource = user?.role === 'student' ? 'student_data' : 'students';
        const meta = await syncManager.getSyncMetadata(resource, userId);

        if (meta && meta.lastSyncAt) {
          setLastSyncedAt(meta.lastSyncAt);
        } else if (typeof navigator !== 'undefined' && navigator.onLine && networkStatus.isOnline()) {
          // Perform initial sync if never synced before
          syncManager.syncCurrentUser();
        }
      } catch (err) {
        console.warn('[useSync] Could not read sync metadata:', err);
      }
    };
    loadSavedSyncMetadata();

    // 2. Subscribe to sync manager broadcast events
    const unsubscribeSync = syncManager.subscribe((event) => {
      if (event.syncing !== undefined) setSyncing(event.syncing);
      if (event.lastSyncedAt) setLastSyncedAt(event.lastSyncedAt);
      if (event.error !== undefined) setSyncError(event.error);
    });

    // 3. Window offline handler to immediately clear syncing
    const handleOffline = () => {
      isOnlineRef.current = false;
      setSyncing(false);
    };

    // 4. Auto-sync ONLY when genuine online connection returns
    const unsubscribeNetwork = networkStatus.subscribe((isOnline) => {
      isOnlineRef.current = isOnline;
      if (!isOnline) {
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return;
      }
      
      if (!networkStatus.isOnline()) {
        return;
      }

      // Online event: connection is usable, perform ONE incremental sync
      console.info('[useSync] Connection verified, triggering incremental sync...');
      syncManager.syncCurrentUser();
    });

    window.addEventListener('offline', handleOffline);

    return () => {
      unsubscribeSync();
      unsubscribeNetwork();
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const syncNow = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { skipped: true, reason: 'Offline' };
    }
    if (!networkStatus.isOnline()) {
      return { skipped: true, reason: 'Offline' };
    }
    return await syncManager.syncCurrentUser();
  }, []);

  return {
    syncing,
    lastSyncedAt,
    syncError,
    syncNow
  };
};

export default useSync;
