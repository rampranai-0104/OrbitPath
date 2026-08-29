import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  CalendarClock,
  HeartHandshake,
  MessageSquareCheck,
  CheckSquare,
  Sparkles,
  FileSpreadsheet,
  BarChart3,
  Bell,
  LogOut,
  Menu,
  X,
  Building2,
  Calendar,
  GraduationCap
} from 'lucide-react';
import { getInitials } from '../utils/formatters';

export const CoordinatorLayout = () => {
  const { coordinator, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  // Close mobile sidebar on route transition
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Fetch quick unread alert count for topbar/sidebar badge
  useEffect(() => {
    let isMounted = true;
    const fetchBadgeData = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        if (isMounted && res.data) {
          setUnreadAlerts(res.data.unreadAlertsCount || 0);
        }
      } catch {
        // Silently handle if unauthenticated or offline
      }
    };
    fetchBadgeData();
    return () => { isMounted = false; };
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

  const coordinatorName = coordinator
    ? `${coordinator.firstName} ${coordinator.lastName}`
    : 'Coordinator';

  const centerName = coordinator?.learningCenter?.name || 'OrbitPath Center';

  const navItems = [
    { to: '/coordinator/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/coordinator/students', label: 'Students', icon: Users },
    {
      to: '/coordinator/attention',
      label: 'Attention Needed',
      icon: AlertTriangle,
      badge: unreadAlerts > 0 ? unreadAlerts : null,
      badgeType: 'danger'
    },
    { to: '/coordinator/follow-ups', label: 'Follow-ups', icon: CalendarClock },
    { to: '/coordinator/support-plans', label: 'Support Plans', icon: HeartHandshake },
    { to: '/coordinator/interactions', label: 'Interactions', icon: MessageSquareCheck },
    { to: '/coordinator/action-items', label: 'Action Items', icon: CheckSquare },
    { to: '/coordinator/opportunities', label: 'Opportunities', icon: Sparkles },
    { to: '/coordinator/reports', label: 'Reports', icon: BarChart3 },
    { to: '/coordinator/import', label: 'Import Students', icon: FileSpreadsheet }
  ];

  return (
    <div className="coordinator-app">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="modal-overlay"
          style={{ zIndex: 45 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`coordinator-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon-wrapper">
            <GraduationCap size={22} />
          </div>
          <div className="brand-info">
            <span className="brand-title">OrbitPath</span>
            <span className="brand-badge">Coordinator</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`nav-badge ${item.badgeType === 'danger' ? 'nav-badge-danger' : 'nav-badge-primary'}`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer / Coordinator Info */}
        <div className="sidebar-footer">
          <div className="user-profile-pill">
            <div className="user-avatar">
              {getInitials(coordinator?.firstName, coordinator?.lastName)}
            </div>
            <div className="user-meta">
              <div className="user-name" title={coordinatorName}>{coordinatorName}</div>
              <div className="user-role" title={centerName}>{centerName}</div>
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
      <div className="coordinator-main">
        {/* Top Header */}
        <header className="coordinator-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <div className="center-badge" title="Assigned Learning Center">
              <Building2 size={14} style={{ color: 'var(--primary)' }} />
              <span>{centerName}</span>
            </div>
          </div>

          <div className="header-right">
            <div className="header-date">
              <Calendar size={15} style={{ color: 'var(--text-muted)' }} />
              <span>{todayFormatted}</span>
            </div>

            <NavLink
              to="/coordinator/notifications"
              className="icon-btn"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadAlerts > 0 && <span className="badge-dot" />}
            </NavLink>

            <NavLink
              to="/coordinator/import"
              className="btn btn-sm btn-primary"
              style={{ display: 'inline-flex', gap: '6px' }}
            >
              <FileSpreadsheet size={15} />
              <span>Import Students</span>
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

export default CoordinatorLayout;
