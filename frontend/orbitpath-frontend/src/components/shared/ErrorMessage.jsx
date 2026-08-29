import React from 'react';
import '../styles/ErrorMessage.css';

const ErrorMessage = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div className="error-message">
      <div className="error-content">
        <span className="error-icon">⚠️</span>
        <p>{message}</p>
        {onDismiss && (
          <button className="error-close" onClick={onDismiss}>✕</button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
