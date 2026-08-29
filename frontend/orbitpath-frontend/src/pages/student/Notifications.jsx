import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import EmptyState from '../../components/shared/EmptyState';
import NotificationCard from '../../components/student/NotificationCard';
import Button from '../../components/shared/Button';
import * as studentService from '../../services/studentService';
import '../styles/Notifications.css';

const Notifications = () => {
  const { student } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'
  const [actionLoading, setActionLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await studentService.getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notifications');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [student]);

  const handleMarkRead = async (notificationId) => {
    setActionLoading(true);
    try {
      await studentService.markNotificationAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n => (n._id === notificationId ? { ...n, isRead: true } : n))
      );
      setSuccess('Notification marked as read');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update notification');
      console.error('Mark read error:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (notificationId) => {
    setActionLoading(true);
    try {
      await studentService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      setSuccess('Notification deleted');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete notification');
      console.error('Delete notification error:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading && notifications.length === 0) return <Loader message="Loading notifications..." />;

  return (
    <div className="notifications-page">
      <div className="page-header">
        <div className="header-text">
          <h1>Notifications</h1>
          <p>Stay up to date with updates from coordinators and system announcements</p>
        </div>
        <div className="header-actions">
          <Button variant="secondary" className="btn-small" onClick={fetchNotifications}>
            🔄 Refresh
          </Button>
        </div>
      </div>

      {success && (
        <div className="success-banner">
          ✅ {success}
        </div>
      )}

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError('')}
        />
      )}

      <div className="notifications-toolbar">
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({notifications.length})
          </button>
          <button 
            className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            Unread ({unreadCount})
          </button>
          <button 
            className={`filter-btn ${filter === 'read' ? 'active' : ''}`}
            onClick={() => setFilter('read')}
          >
            Read ({notifications.length - unreadCount})
          </button>
        </div>
      </div>

      <div className="notifications-container">
        {filteredNotifications.length > 0 ? (
          <div className="notifications-list">
            {filteredNotifications.map(notification => (
              <NotificationCard 
                key={notification._id}
                notification={notification}
                onMarkRead={handleMarkRead}
                onDelete={handleDelete}
                isLoading={actionLoading}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Notifications"
            message={filter === 'unread' ? 'You have caught up with all notifications!' : 'No notifications found in this view.'}
            icon="🔔"
          />
        )}
      </div>
    </div>
  );
};

export default Notifications;
