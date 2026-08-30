const SIMULATED_OFFLINE_KEY = 'orbitpath_simulated_offline';
let simulatedOffline = typeof sessionStorage !== 'undefined'
  ? sessionStorage.getItem(SIMULATED_OFFLINE_KEY) === 'true'
  : false;

const listeners = new Set();
let onlineState = typeof navigator !== 'undefined' ? navigator.onLine : true;
let isCheckingHealth = false;
let lastHealthCheckTime = 0;
let healthCheckTimer = null;

const notifyListeners = (state, reason = null) => {
  listeners.forEach((fn) => {
    try {
      fn(state, reason);
    } catch (e) {
      console.error('[networkStatus] listener error:', e);
    }
  });
};

/**
 * Returns true only if browser navigator is online, simulated offline is false,
 * and backend is confirmed reachable.
 */
export const isOnline = () => {
  if (simulatedOffline) return false;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    onlineState = false;
    return false;
  }
  return onlineState;
};

/**
 * Lightweight check to verify backend reachability.
 * NEVER makes a request if navigator.onLine is false or simulated offline is active.
 * Uses a tight 2-second timeout so it never hangs.
 */
export const checkBackendReachability = async () => {
  if (simulatedOffline) {
    onlineState = false;
    notifyListeners(false, 'simulated_offline');
    return false;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    onlineState = false;
    notifyListeners(false, 'offline');
    return false;
  }

  const now = Date.now();
  if (isCheckingHealth) {
    return onlineState;
  }
  if (now - lastHealthCheckTime < 3000) {
    return onlineState;
  }

  isCheckingHealth = true;
  lastHealthCheckTime = now;

  try {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:6677/api';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: controller.signal
    }).catch(() => null);

    clearTimeout(timeoutId);

    if (simulatedOffline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      onlineState = false;
      notifyListeners(false, 'offline');
      return false;
    }

    const isReachable = response !== null && (response.ok || response.status < 500);
    onlineState = isReachable;
    notifyListeners(isReachable, isReachable ? 'online' : 'unreachable');
    return isReachable;
  } catch {
    onlineState = false;
    notifyListeners(false, 'unreachable');
    return false;
  } finally {
    isCheckingHealth = false;
  }
};

export const setSimulatedOffline = (value) => {
  simulatedOffline = Boolean(value);
  if (typeof sessionStorage !== 'undefined') {
    if (simulatedOffline) {
      sessionStorage.setItem(SIMULATED_OFFLINE_KEY, 'true');
    } else {
      sessionStorage.removeItem(SIMULATED_OFFLINE_KEY);
    }
  }

  if (simulatedOffline) {
    onlineState = false;
    notifyListeners(false, 'simulated_offline');
  } else {
    notifyListeners(typeof navigator !== 'undefined' ? navigator.onLine : true, 'simulated_online');
    checkBackendReachability();
  }
};

export const toggleSimulatedOffline = () => {
  setSimulatedOffline(!simulatedOffline);
  return simulatedOffline;
};

export const isSimulatedOffline = () => simulatedOffline;

// Browser event listeners
if (typeof window !== 'undefined') {
  window.addEventListener('offline', () => {
    if (healthCheckTimer) {
      clearTimeout(healthCheckTimer);
      healthCheckTimer = null;
    }
    onlineState = false;
    notifyListeners(false, 'offline');
  });

  window.addEventListener('online', () => {
    if (simulatedOffline) return;
    if (healthCheckTimer) clearTimeout(healthCheckTimer);
    healthCheckTimer = setTimeout(async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine && !simulatedOffline) {
        await checkBackendReachability();
      } else {
        onlineState = false;
        notifyListeners(false, 'offline');
      }
    }, 600);
  });
}

export const networkStatus = {
  isOnline,
  checkReachability: checkBackendReachability,
  setSimulatedOffline,
  toggleSimulatedOffline,
  isSimulatedOffline,
  subscribe: (callback) => {
    listeners.add(callback);
    return () => listeners.delete(callback);
  }
};

export default networkStatus;
