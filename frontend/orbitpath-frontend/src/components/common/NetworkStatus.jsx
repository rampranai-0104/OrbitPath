import React from 'react';
import useOnlineStatus from '../../hooks/useOnlineStatus';
import { Wifi, WifiOff } from 'lucide-react';

export const NetworkStatus = () => {
  const { isOnline, isChecking, checkReachability } = useOnlineStatus();

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.8rem',
        color: isOnline ? 'var(--success)' : 'var(--warning)',
        cursor: 'pointer'
      }}
      onClick={() => checkReachability()}
      title={isOnline ? 'Online (Connected to server)' : 'Offline (Click to retry connection)'}
    >
      {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
      <span>{isChecking ? 'Checking...' : isOnline ? 'Online' : 'Offline'}</span>
    </div>
  );
};

export default NetworkStatus;
