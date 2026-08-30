import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import SyncStatus from '../common/SyncStatus';
import '../styles/StudentNavbar.css';

const StudentNavbar = ({ onSidebarToggle }) => {
  const { student, user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentName = student 
    ? `${student.firstName} ${student.lastName}`
    : user?.email 
      ? user.email.split('@')[0]
      : 'Student';

  return (
    <nav className="student-navbar">
      <div className="navbar-left">
        <button className="sidebar-toggle" onClick={onSidebarToggle} aria-label="Toggle navigation">
          ☰
        </button>
        <div className="navbar-title">
          <Link to="/student/dashboard" className="logo-link">
            <h1>🛰️ OrbitPath</h1>
          </Link>
        </div>
      </div>

      <div className="navbar-right">
        <div className="student-info">
          <span className="student-name">{studentName}</span>
          {student?.rollNo && <span className="student-roll">({student.rollNo})</span>}
        </div>

        <SyncStatus />

        <div className="navbar-actions">
          <button 
            className="notification-btn" 
            onClick={() => navigate('/student/notifications')}
            title="Notifications"
          >
            🔔
          </button>

          <div className="profile-menu">
            <button 
              className="profile-btn"
              onClick={() => setShowMenu(!showMenu)}
              title="User menu"
            >
              👤
            </button>
            {showMenu && (
              <div className="menu-dropdown">
                <Link 
                  to="/student/profile" 
                  className="menu-item"
                  onClick={() => setShowMenu(false)}
                >
                  👤 My Profile
                </Link>
                <Link 
                  to="/student/academic" 
                  className="menu-item"
                  onClick={() => setShowMenu(false)}
                >
                  📚 Academic Records
                </Link>
                <button 
                  className="menu-item logout"
                  onClick={() => {
                    setShowMenu(false);
                    handleLogout();
                  }}
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default StudentNavbar;
