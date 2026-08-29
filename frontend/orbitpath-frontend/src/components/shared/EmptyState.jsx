import React from 'react';
import '../styles/EmptyState.css';

const EmptyState = ({ 
  title = 'No Data', 
  message = 'Nothing to display here', 
  icon = '📭',
  action = null 
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
};

export default EmptyState;
