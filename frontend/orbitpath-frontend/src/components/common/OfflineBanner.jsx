import React from 'react';
import useOnlineStatus from '../../hooks/useOnlineStatus';
import useSync from '../../hooks/useSync';
import { WifiOff, Database, Clock } from 'lucide-react';

const formatOfflineTime = (isoString) => {
  if (!isoString) return null;
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const OfflineBanner = () => {
  const { isOnline } = useOnlineStatus();
  const { lastSyncedAt } = useSync();

  // Show banner if either hook or navigator indicates offline
  const isEffectivelyOffline = !isOnline || (typeof navigator !== 'undefined' && !navigator.onLine);

  if (!isEffectivelyOffline) return null;

  const timeString = formatOfflineTime(lastSyncedAt);

  return (
    <div style={{
      backgroundColor: '#fef3c7',
      color: '#92400e',
      borderBottom: '1px solid #fde68a',
      padding: '8px 16px',
      fontSize: '0.82rem',
      fontWeight: 500,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '14px',
      position: 'sticky',
      top: 0,
      zIndex: 60,
      boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
      flexWrap: 'wrap'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <WifiOff size={15} />
        <span>You're offline. Showing the latest saved data.</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.9 }}>
        <Database size={14} />
        <span>Cached in IndexedDB</span>
      </div>

      {timeString && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', opacity: 0.85, fontSize: '0.78rem' }}>
          <Clock size={13} />
          <span>Last synced: {timeString}</span>
        </div>
      )}
    </div>
  );
};

export default OfflineBanner;
