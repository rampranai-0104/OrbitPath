import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import '../styles/StudentSidebar.css';

const StudentSidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  const navItems = [
    { path: '/student/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/student/profile', label: 'Profile', icon: '👤' },
    { path: '/student/academic', label: 'Academic Records', icon: '📚' },
    { path: '/student/skills', label: 'Skills', icon: '🎯' },
    { path: '/student/career-goals', label: 'Career Goals', icon: '🚀' },
    { path: '/student/achievements', label: 'Achievements', icon: '🏆' },
    { path: '/student/progress', label: 'Progress', icon: '📈' },
    { path: '/student/support-requests', label: 'Support Requests', icon: '🤝' },
    { path: '/student/notifications', label: 'Notifications', icon: '🔔' }
  ];

  const isActive = (path) => {
    if (location.pathname === path) return true;
    if (path === '/student/academic' && location.pathname === '/student/academic-records') return true;
    return false;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'active' : ''}`} onClick={onClose}></div>
      <aside className={`student-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>🛰️ OrbitPath</h2>
          <button className="sidebar-close" onClick={onClose}>✕</button>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default StudentSidebar;
