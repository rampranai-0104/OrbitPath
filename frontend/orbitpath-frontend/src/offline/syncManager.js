import { initDB } from './db';
import coordinatorStore from './coordinatorStore';
import studentStore from './studentStore';
import api from '../services/api';
import tokenStorage from '../utils/tokenStorage';
import networkStatus from './networkStatus';

const syncListeners = new Set();
let syncInProgress = false;
let activeAbortController = null;

const notifySyncListeners = (payload) => {
  syncListeners.forEach((cb) => {
    try {
      cb(payload);
    } catch (e) {
      console.warn('[syncManager] listener error:', e);
    }
  });
};

/**
 * Global offline event listener:
 * Immediately abort active requests and broadcast offline state.
 */
if (typeof window !== 'undefined') {
  window.addEventListener('offline', () => {
    syncManager.cancelOrResetSync('offline');
  });
}

export const syncManager = {
  isSyncing: () => syncInProgress,

  /**
   * Immediately abort in-flight requests, release lock, and notify listeners
   */
  cancelOrResetSync: (reason = 'offline') => {
    if (activeAbortController) {
      try {
        activeAbortController.abort();
      } catch {
        // ignore abort error
      }
      activeAbortController = null;
    }
    syncInProgress = false;
    notifySyncListeners({
      syncing: false,
      error: reason
    });
  },

  /**
   * Get synchronization metadata for a resource
   */
  getSyncMetadata: async (resource, userId) => {
    try {
      const db = await initDB();
      const key = `${userId || 'default'}_${resource}`;
      const meta = await db.get('syncMetadata', key);
      return meta || { resourceKey: key, lastSyncAt: null, status: 'idle' };
    } catch (err) {
      console.warn('[syncManager] getSyncMetadata error:', err);
      return { resourceKey: `${userId || 'default'}_${resource}`, lastSyncAt: null, status: 'idle' };
    }
  },

  /**
   * Save synchronization timestamp & status
   */
  setSyncMetadata: async (resource, userId, lastSyncAt, status = 'success') => {
    try {
      const db = await initDB();
      const key = `${userId || 'default'}_${resource}`;
      await db.put('syncMetadata', {
        resourceKey: key,
        resource,
        userId: userId || 'default',
        lastSyncAt,
        status,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn('[syncManager] setSyncMetadata error:', err);
    }
  },

  /**
   * Perform incremental synchronization for Coordinator
   * Follows strict state machine:
   * 1. Check browser network state
   * 2. Check backend reachability
   * 3. Re-check browser network state (handles race condition during health check)
   * 4. Acquire lock (syncInProgress = true)
   * 5. Set syncing = true
   * 6. Perform API synchronization
   * 7. Update IndexedDB & lastSyncAt
   * 8. Set syncing = false in finally
   */
  syncCoordinatorData: async (coordinatorId) => {
    // Check 1: Browser network state
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      notifySyncListeners({ syncing: false, error: 'offline' });
      return { skipped: true, reason: 'Browser is offline' };
    }
    if (!networkStatus.isOnline()) {
      notifySyncListeners({ syncing: false, error: 'offline' });
      return { skipped: true, reason: 'Offline' };
    }

    // Check 2: Lock check
    if (syncInProgress) {
      return { skipped: true, reason: 'Sync already in progress' };
    }

    // Check 3: Backend reachability check (DO NOT set syncing=true yet)
    const isReachable = await networkStatus.checkReachability();
    if (!isReachable) {
      notifySyncListeners({ syncing: false, error: 'connection_unavailable' });
      return { skipped: true, reason: 'Backend is unreachable' };
    }

    // Check 4: Re-check network state AFTER health check (Race Condition Defense)
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      notifySyncListeners({ syncing: false, error: 'offline' });
      return { skipped: true, reason: 'Went offline during connectivity check' };
    }
    if (!networkStatus.isOnline()) {
      notifySyncListeners({ syncing: false, error: 'offline' });
      return { skipped: true, reason: 'Went offline during connectivity check' };
    }

    // Check 5: Re-verify lock after async check
    if (syncInProgress) {
      return { skipped: true, reason: 'Sync already in progress' };
    }

    // ----------------------------------------------------
    // LOCK ACQUISITION: Only after all network checks pass
    // ----------------------------------------------------
    syncInProgress = true;
    activeAbortController = new AbortController();
    notifySyncListeners({ syncing: true, error: null });

    let hasSucceeded = false;

    try {
      // Check last synchronization timestamp
      const meta = await syncManager.getSyncMetadata('students', coordinatorId);
      const lastSyncAt = meta.lastSyncAt;

      // Incremental sync query parameter
      const params = {};
      if (lastSyncAt) {
        params.updatedSince = lastSyncAt;
      }

      console.info(`[SyncManager] Incremental sync starting. lastSyncAt: ${lastSyncAt || 'Initial'}`);
      const studentsResponse = await api.get('/coordinator/students', {
        params,
        signal: activeAbortController.signal,
        timeout: 4000
      });

      // Check if went offline while request was in-flight
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Went offline during students synchronization');
      }

      const changedStudents = Array.isArray(studentsResponse.data) ? studentsResponse.data : [];

      if (changedStudents.length > 0) {
        // Upsert only changed records (preserves unchanged records)
        await coordinatorStore.upsertStudents(changedStudents, coordinatorId);
        console.info(`[SyncManager] Incremental sync updated ${changedStudents.length} modified record(s).`);
      } else {
        console.info('[SyncManager] Incremental sync: 0 records modified since last sync.');
      }

      // Synchronize dashboard statistics
      try {
        const statsResponse = await api.get('/dashboard/stats', {
          signal: activeAbortController.signal,
          timeout: 4000
        });
        if (statsResponse.data) {
          await coordinatorStore.saveDashboardStats(statsResponse.data, coordinatorId);
        }
      } catch (statsErr) {
        // If aborted or offline, fail the whole sync to preserve lastSyncAt integrity
        if (statsErr.name === 'CanceledError' || statsErr.name === 'AbortError' || !navigator.onLine) {
          throw statsErr;
        }
        console.warn('[SyncManager] Stats update skipped:', statsErr.message);
      }

      // Re-verify network state before committing lastSyncAt
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Went offline before commit');
      }

      // COMMIT: Only update lastSyncAt after all sync operations succeed
      const newSyncTimestamp = new Date().toISOString();
      await syncManager.setSyncMetadata('students', coordinatorId, newSyncTimestamp, 'success');

      hasSucceeded = true;
      notifySyncListeners({
        syncing: false,
        lastSyncedAt: newSyncTimestamp,
        updatedCount: changedStudents.length,
        error: null
      });

      return { success: true, updatedCount: changedStudents.length, lastSyncedAt: newSyncTimestamp };
    } catch (err) {
      if (err.name === 'CanceledError' || err.name === 'AbortError' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
        console.info('[SyncManager] Sync canceled due to network transition.');
        notifySyncListeners({ syncing: false, error: 'offline' });
        return { canceled: true };
      }

      console.warn('[SyncManager] Sync failed, preserving existing IndexedDB cache:', err.message);
      notifySyncListeners({ syncing: false, error: err.message });
      return { success: false, error: err.message };
    } finally {
      // Release lock and clean up controller
      syncInProgress = false;
      activeAbortController = null;
      // If failed without notifying, ensure syncing is false
      if (!hasSucceeded) {
        notifySyncListeners({ syncing: false });
      }
    }
  },

  /**
   * Perform synchronization for Student
   */
  syncStudentData: async (userId) => {
    // 1. Pre-flight network check
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      notifySyncListeners({ syncing: false, error: 'offline' });
      return { skipped: true, reason: 'Browser is offline' };
    }
    if (!networkStatus.isOnline()) {
      notifySyncListeners({ syncing: false, error: 'offline' });
      return { skipped: true, reason: 'Offline' };
    }

    if (syncInProgress) {
      return { skipped: true, reason: 'Sync already in progress' };
    }

    // 2. Backend reachability check
    const isReachable = await networkStatus.checkReachability();
    if (!isReachable) {
      notifySyncListeners({ syncing: false, error: 'connection_unavailable' });
      return { skipped: true, reason: 'Backend is unreachable' };
    }

    // 3. Race condition re-check
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      notifySyncListeners({ syncing: false, error: 'offline' });
      return { skipped: true, reason: 'Went offline during connectivity check' };
    }
    if (syncInProgress) {
      return { skipped: true, reason: 'Sync already in progress' };
    }

    // 4. Acquire lock
    syncInProgress = true;
    activeAbortController = new AbortController();
    notifySyncListeners({ syncing: true, error: null });

    let hasSucceeded = false;

    try {
      console.info(`[SyncManager] Syncing student data for user: ${userId}`);
      const response = await api.get('/students/me/data', {
        signal: activeAbortController.signal,
        timeout: 4000
      });

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('Went offline during student sync');
      }

      if (response.data) {
        const { profile, progress } = response.data;
        if (profile) await studentStore.saveProfile(profile, userId);
        if (progress) await studentStore.saveProgress(progress, userId);
      }

      const newSyncTimestamp = new Date().toISOString();
      await syncManager.setSyncMetadata('student_data', userId, newSyncTimestamp, 'success');

      hasSucceeded = true;
      notifySyncListeners({ syncing: false, lastSyncedAt: newSyncTimestamp, error: null });
      return { success: true, lastSyncedAt: newSyncTimestamp };
    } catch (err) {
      if (err.name === 'CanceledError' || err.name === 'AbortError' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
        notifySyncListeners({ syncing: false, error: 'offline' });
        return { canceled: true };
      }
      console.warn('[SyncManager] Student sync failed, preserving existing data:', err.message);
      notifySyncListeners({ syncing: false, error: err.message });
      return { success: false, error: err.message };
    } finally {
      syncInProgress = false;
      activeAbortController = null;
      if (!hasSucceeded) {
        notifySyncListeners({ syncing: false });
      }
    }
  },

  /**
   * Universal sync dispatcher based on authenticated user role
   */
  syncCurrentUser: async () => {
    // Early strict offline check
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { skipped: true, reason: 'Offline' };
    }
    if (!networkStatus.isOnline()) {
      return { skipped: true, reason: 'Offline' };
    }

    const user = tokenStorage.getUser();
    if (!user) return { success: false, message: 'No authenticated user' };

    if (user.role === 'coordinator') {
      const coord = tokenStorage.getCoordinator();
      return await syncManager.syncCoordinatorData(coord?._id || user._id || user.id);
    }

    if (user.role === 'student') {
      return await syncManager.syncStudentData(user._id || user.id);
    }

    return { success: false, message: 'Unsupported role' };
  },

  subscribe: (callback) => {
    syncListeners.add(callback);
    return () => syncListeners.delete(callback);
  }
};

export default syncManager;
