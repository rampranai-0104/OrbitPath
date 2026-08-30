import React, { useState, useEffect } from 'react';
import useOnlineStatus from '../../hooks/useOnlineStatus';
import useSync from '../../hooks/useSync';
import { WifiOff, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';

const formatTimeAgo = (isoString) => {
  if (!isoString) return 'Not yet synced';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Synced just now';
  if (diffMins === 1) return 'Last synced 1 min ago';
  if (diffMins < 60) return `Last synced ${diffMins} mins ago`;
  const diffHours = Math.floor(diffMins / 60);
  return `Last synced ${diffHours} hr${diffHours > 1 ? 's' : ''} ago`;
};

export const SyncStatus = ({ className = '' }) => {
  const { isOnline } = useOnlineStatus();
  const { syncing, lastSyncedAt, syncError, syncNow } = useSync();
  const [, setTick] = useState(0);

  // Re-calculate relative time every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  const isBrowserOffline = typeof navigator !== 'undefined' && !navigator.onLine;

  // 1. STRICT OFFLINE STATE: if navigator is offline or error is 'offline'
  if (isBrowserOffline || syncError === 'offline') {
    return (
      <div
        className={`sync-status sync-status-offline ${className}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: '#fef3c7',
          color: '#92400e',
          fontSize: '0.78rem',
          fontWeight: 500
        }}
        title="Showing offline data cached in IndexedDB"
      >
        <WifiOff size={13} />
        <span>Offline &middot; Showing saved data</span>
      </div>
    );
  }

  // 2. NAVIGATOR ONLINE BUT BACKEND UNREACHABLE
  if (!isOnline || syncError === 'connection_unavailable') {
    return (
      <div
        className={`sync-status sync-status-offline ${className}`}
        onClick={() => syncNow()}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: '#fef3c7',
          color: '#92400e',
          fontSize: '0.78rem',
          fontWeight: 500,
          cursor: 'pointer'
        }}
        title="Backend connection is unavailable. Showing data from IndexedDB."
      >
        <WifiOff size={13} />
        <span>Connection unavailable &middot; Showing saved data</span>
      </div>
    );
  }

  // 3. ONLINE + SYNCING STATE (only shown when genuinely online and reachable)
  if (syncing) {
    return (
      <div
        className={`sync-status sync-status-syncing ${className}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--primary-light)',
          color: 'var(--primary-hover)',
          fontSize: '0.78rem',
          fontWeight: 500
        }}
      >
        <RefreshCw size={13} className="spin-slow" />
        <span>Syncing...</span>
      </div>
    );
  }

  // 4. ONLINE + SYNC FAILED STATE
  if (syncError && syncError !== 'offline' && syncError !== 'connection_unavailable') {
    return (
      <div
        className={`sync-status sync-status-failed ${className}`}
        onClick={() => syncNow()}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: '#fee2e2',
          color: '#991b1b',
          fontSize: '0.78rem',
          fontWeight: 500,
          cursor: 'pointer'
        }}
        title={`Sync attempt failed: ${syncError}. Click to retry.`}
      >
        <AlertTriangle size={13} />
        <span>Sync failed &middot; Showing saved data</span>
      </div>
    );
  }

  // 5. ONLINE + SUCCESS STATE
  if (lastSyncedAt) {
    return (
      <div
        className={`sync-status sync-status-online ${className}`}
        onClick={() => syncNow()}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: '#ecfdf5',
          color: '#065f46',
          fontSize: '0.78rem',
          fontWeight: 500,
          cursor: 'pointer'
        }}
        title="Click to manually refresh data"
      >
        <CheckCircle2 size={13} style={{ color: 'var(--success)' }} />
        <span>{formatTimeAgo(lastSyncedAt)}</span>
      </div>
    );
  }

  // 6. ONLINE + NEVER SYNCED
  return (
    <div
      className={`sync-status sync-status-idle ${className}`}
      onClick={() => syncNow()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 10px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'var(--bg-subtle)',
        color: 'var(--text-muted)',
        fontSize: '0.78rem',
        fontWeight: 500,
        cursor: 'pointer'
      }}
      title="Click to synchronize"
    >
      <span>Not yet synced</span>
    </div>
  );
};

export default SyncStatus;
