import React from 'react';
import '../styles/NotificationCard.css';
import Button from '../shared/Button';

const NotificationCard = ({ notification, onMarkRead = null, onDelete = null, isLoading = false }) => {
  if (!notification) return null;

  const notifTitle = notification.type || notification.title || 'Notification';
  const notifMessage = notification.message || notification.description || '';
  const notifDate = notification.createdAt || notification.date;

  return (
    <div className={`notification-card ${notification.isRead ? 'read' : 'unread'}`}>
      <div className="notification-header">
        <div className="notification-title">
          <span className="notif-icon">🔔</span>
          <h4>{notifTitle}</h4>
          {!notification.isRead && <span className="unread-dot" title="Unread">●</span>}
        </div>
        {notifDate && (
          <span className="timestamp">
            {new Date(notifDate).toLocaleDateString()} {new Date(notifDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

      {notifMessage && (
        <p className="notification-message">{notifMessage}</p>
      )}

      {(onMarkRead || onDelete) && (
        <div className="notification-actions">
          {!notification.isRead && onMarkRead && (
            <Button 
              variant="secondary" 
              onClick={() => onMarkRead(notification._id)}
              disabled={isLoading}
              className="btn-small"
            >
              ✓ Mark as Read
            </Button>
          )}
          {onDelete && (
            <Button 
              variant="danger" 
              onClick={() => onDelete(notification._id)}
              disabled={isLoading}
              className="btn-small"
            >
              🗑️ Delete
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCard;
