import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const ErrorMessage = ({
  message = 'An unexpected error occurred. Please try again.',
  onRetry,
  className = ''
}) => {
  return (
    <div className={`error-banner ${className}`} role="alert">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <AlertCircle size={18} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn btn-sm btn-outline"
          style={{
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
            backgroundColor: '#ffffff'
          }}
        >
          <RefreshCw size={14} />
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
