import { useState, useEffect, useCallback } from 'react';
import networkStatus from '../offline/networkStatus';

export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(() => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return false;
    }
    return networkStatus.isOnline();
  });
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    // 1. Direct browser event listeners for zero-latency detection
    const handleOffline = () => {
      setIsOnline(false);
    };

    const handleOnline = () => {
      // Re-verify reachability
      networkStatus.checkReachability().then((reachable) => {
        setIsOnline(reachable);
      });
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    // 2. Subscription to networkStatus state broadcaster
    const unsubscribeNetwork = networkStatus.subscribe((status) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOnline(false);
      } else {
        setIsOnline(status);
      }
    });

    // 3. Force an immediate health check on mount to combat Chrome DevTools
    // sometimes falsely reporting navigator.onLine = true when served from Service Worker cache.
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      networkStatus.checkReachability().then((reachable) => {
        setIsOnline(reachable);
      });
    }

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      unsubscribeNetwork();
    };
  }, []);

  const checkReachability = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOnline(false);
      return false;
    }
    setIsChecking(true);
    const status = await networkStatus.checkReachability();
    setIsChecking(false);
    setIsOnline(status);
    return status;
  }, []);

  return {
    isOnline,
    isChecking,
    checkReachability
  };
};

export default useOnlineStatus;
