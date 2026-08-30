import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  LayoutDashboard,
  User,
  BookOpen,
  Star,
  Target,
  Award,
  TrendingUp,
  HelpCircle,
  Bell,
  Menu,
  X,
  LogOut,
  Calendar,
  GraduationCap
} from 'lucide-react';
import { getInitials } from '../utils/formatters';
import OfflineBanner from '../components/common/OfflineBanner';
import SyncStatus from '../components/common/SyncStatus';

export const StudentLayout = () => {
  const { student, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Close mobile sidebar on route transition
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const studentName = student
    ? `${student.firstName} ${student.lastName}`
    : user?.email 
      ? user.email.split('@')[0]
      : 'Student';
      
  const studentRoll = student?.rollNo || 'Student Account';

  const navItems = [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'Profile', icon: User },
    { to: '/student/academic', label: 'Academic Records', icon: BookOpen },
    { to: '/student/skills', label: 'Skills', icon: Star },
    { to: '/student/career', label: 'Career Goals', icon: Target },
    { to: '/student/achievements', label: 'Achievements', icon: Award },
    { to: '/student/progress', label: 'Progress', icon: TrendingUp },
    { to: '/student/support', label: 'Support Requests', icon: HelpCircle },
    { to: '/student/notifications', label: 'Notifications', icon: Bell }
  ];

  return (
    <div className="student-app">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="modal-overlay"
          style={{ zIndex: 45 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`student-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon-wrapper">
            <GraduationCap size={22} />
          </div>
          <div className="brand-info">
            <span className="brand-title">OrbitPath</span>
            <span className="brand-badge" style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)' }}>Student</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">My Learning</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item coord-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer / Student Info */}
        <div className="sidebar-footer">
          <div className="user-profile-pill">
            <div className="user-avatar">
              {getInitials(student?.firstName, student?.lastName) || 'ST'}
            </div>
            <div className="user-meta">
              <div className="user-name" title={studentName}>{studentName}</div>
              <div className="user-role" title={studentRoll}>{studentRoll}</div>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign out"
              style={{ width: '32px', height: '32px' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="student-main">
        <OfflineBanner />
        {/* Top Header */}
        <header className="student-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <div className="center-badge" title="Welcome back">
              <span>👋 Welcome back, {student?.firstName || 'Student'}</span>
            </div>
          </div>

          <div className="header-right">
            <SyncStatus />
            <div className="header-date">
              <Calendar size={15} style={{ color: 'var(--text-muted)' }} />
              <span>{todayFormatted}</span>
            </div>
            <NavLink
              to="/student/notifications"
              className="icon-btn"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </NavLink>
          </div>
        </header>

        {/* Dynamic Page Views */}
        <main className="content-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
