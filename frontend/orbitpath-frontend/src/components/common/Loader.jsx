import React from 'react';

export const Loader = ({ message = 'Loading...', size = 'medium', fullPage = false }) => {
  const content = (
    <div className="loader-container">
      <div className={`spinner ${size === 'small' ? 'spinner-sm' : ''}`} />
      {message && <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{message}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;
