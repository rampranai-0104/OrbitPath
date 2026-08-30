import React, { useState, useEffect } from 'react';
import Chatbot from '../../components/shared/Chatbot';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import dashboardService from '../../services/dashboardService';
import coordinatorService from '../../services/coordinatorService';
import RiskBadge from '../../components/coordinator/RiskBadge';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import {
  Users,
  AlertTriangle,
  CalendarClock,
  HeartHandshake,
  ArrowRight,
  ChevronRight,
  Clock,
  CheckCircle2,
  Activity,
  Plus
} from 'lucide-react';
import { formatDate, formatTime, getInitials } from '../../utils/formatters';

export const CoordinatorDashboard = () => {
  const { coordinator } = useAuth();
  const [stats, setStats] = useState(null);
  const [attentionStudents, setAttentionStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch dashboard stats
      const statsData = await dashboardService.getStats();
      setStats(statsData);

      // 2. Fetch high & critical risk students needing attention
      try {
        const highRisk = await coordinatorService.getStudents({ riskLevel: 'HIGH' });
        const criticalRisk = await coordinatorService.getStudents({ riskLevel: 'CRITICAL' });
        const combined = [...(criticalRisk || []), ...(highRisk || [])];
        setAttentionStudents(combined.slice(0, 5));
      } catch {
        // Fallback if filter not populated
        setAttentionStudents([]);
      }
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
      setError(err.response?.data?.message || err.message || 'Unable to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const coordinatorFirstName = coordinator?.firstName || 'Coordinator';

  const todayDateString = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  if (loading) {
    return <Loader fullPage message="Loading your student overview..." />;
  }

  if (error) {
    return (
      <div style={{ padding: '24px 0' }}>
        <ErrorMessage message={error} onRetry={fetchDashboard} />
      </div>
    );
  }

  const riskDist = stats?.riskDistribution || { critical: 0, high: 0, medium: 0, low: 0 };
  const attentionCount = (riskDist.critical || 0) + (riskDist.high || 0);

  return (
    <div>
      {/* Header Banner */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
          <span>{todayDateString}</span>
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em', marginTop: '2px' }}>
          {getGreeting()}, {coordinatorFirstName}
        </h1>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Here's what's happening with your students today.
        </p>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="kpi-grid">
        {/* Total Students */}
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Students</span>
            <div className="kpi-icon-box kpi-icon-purple">
              <Users size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{stats?.totalStudents ?? 0}</div>
            <div className="kpi-subtext">
              Across assigned learning center
            </div>
          </div>
        </div>

        {/* Needs Attention */}
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Needs Attention</span>
            <div className="kpi-icon-box kpi-icon-rose">
              <AlertTriangle size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: attentionCount > 0 ? 'var(--danger-text)' : 'inherit' }}>
              {attentionCount}
            </div>
            <div className="kpi-subtext">
              {riskDist.critical > 0 ? (
                <span style={{ color: 'var(--danger-text)', fontWeight: 600 }}>
                  {riskDist.critical} critical &bull; {riskDist.high} high risk
                </span>
              ) : (
                'High & critical risk alerts'
              )}
            </div>
          </div>
        </div>

        {/* Follow-ups Today */}
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Pending Follow-ups</span>
            <div className="kpi-icon-box kpi-icon-amber">
              <CalendarClock size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{stats?.pendingFollowUpsCount ?? 0}</div>
            <div className="kpi-subtext">
              <Link to="/coordinator/follow-ups" style={{ color: 'var(--primary)', fontWeight: 500 }}>
                View schedule &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* Active Support Plans */}
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Support Plans</span>
            <div className="kpi-icon-box kpi-icon-emerald">
              <HeartHandshake size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{stats?.activeSupportPlansCount ?? 0}</div>
            <div className="kpi-subtext">
              Currently active interventions
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Students Needing Attention + Today's Follow-ups */}
      <div className="dashboard-main-grid">
        {/* Left Column: Students Needing Attention */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <AlertTriangle size={18} style={{ color: 'var(--danger)' }} />
              <div>
                <h3 className="card-title">Students Needing Attention</h3>
                <span className="card-subtitle">Prioritized interventions and risk triggers</span>
              </div>
            </div>
            <Link to="/coordinator/attention" className="btn btn-sm btn-outline" style={{ gap: '4px' }}>
              View All
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="card-body" style={{ padding: '0' }}>
            {attentionStudents.length > 0 ? (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Grade</th>
                      <th>Attendance</th>
                      <th>Risk</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attentionStudents.map((s) => {
                      const fullName = `${s.firstName} ${s.lastName}`;
                      const att = s.attendancePercentage ?? 100;
                      return (
                        <tr key={s._id}>
                          <td>
                            <div className="student-meta-cell">
                              <div className="student-avatar" style={{ width: '32px', height: '32px', fontSize: '0.78rem' }}>
                                {getInitials(s.firstName, s.lastName)}
                              </div>
                              <div>
                                <div className="student-name-text" style={{ fontSize: '0.86rem' }}>{fullName}</div>
                                <div className="student-sub-text">{s.rollNo}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: '0.82rem' }}>{s.grade || '—'}</span>
                          </td>
                          <td>
                            <span style={{
                              fontWeight: 600,
                              fontSize: '0.82rem',
                              color: att < 75 ? 'var(--danger-text)' : 'inherit'
                            }}>
                              {att}%
                            </span>
                          </td>
                          <td>
                            <RiskBadge level={s.riskLevel} size="small" />
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <Link
                              to={`/coordinator/students/${s._id}`}
                              className="btn btn-sm btn-outline-primary"
                              style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                            >
                              Take Action
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: '36px 20px', textAlign: 'center' }}>
                <CheckCircle2 size={32} style={{ color: 'var(--success)', margin: '0 auto 10px' }} />
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>All Students in Good Standing</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  No students are currently flagged under high or critical risk thresholds.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Today's Follow-ups */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <CalendarClock size={18} style={{ color: 'var(--warning)' }} />
              <div>
                <h3 className="card-title">Upcoming Follow-ups</h3>
                <span className="card-subtitle">Scheduled check-ins and mentorship</span>
              </div>
            </div>
            <Link to="/coordinator/follow-ups" className="btn btn-sm btn-outline" style={{ gap: '4px' }}>
              Full Schedule
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="card-body">
            {stats?.upcomingFollowUps && stats.upcomingFollowUps.length > 0 ? (
              <div className="timeline-list">
                {stats.upcomingFollowUps.map((fu) => {
                  const student = fu.student;
                  const sName = student ? `${student.firstName} ${student.lastName}` : 'Assigned Student';
                  return (
                    <div key={fu._id} className="timeline-item">
                      <div className="timeline-time-col">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={13} />
                          <span>{formatTime(fu.scheduledDate)}</span>
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {formatDate(fu.scheduledDate, { month: 'short', day: 'numeric' })}
                        </div>
                      </div>

                      <div className="timeline-content">
                        <div className="timeline-title">{sName}</div>
                        <div className="timeline-desc">
                          {fu.notes || 'Scheduled counseling & progress check'}
                        </div>
                      </div>

                      {student?._id && (
                        <Link
                          to={`/coordinator/students/${student._id}`}
                          className="icon-btn"
                          title="Open student profile"
                          style={{ width: '28px', height: '28px', flexShrink: 0 }}
                        >
                          <ChevronRight size={14} />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="No follow-ups scheduled"
                description="You are all caught up for today. Schedule a new follow-up from any student profile."
              />
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Student Activity & Risk Distribution */}
      <div className="dashboard-bottom-grid">
        {/* Recent Student Activity */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <Activity size={18} style={{ color: 'var(--primary)' }} />
              <div>
                <h3 className="card-title">Recent Student Activity & Interactions</h3>
                <span className="card-subtitle">Latest counseling, notes, and records updated</span>
              </div>
            </div>
            <Link to="/coordinator/interactions" className="btn btn-sm btn-outline" style={{ gap: '4px' }}>
              View History
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="card-body">
            {stats?.recentInteractions && stats.recentInteractions.length > 0 ? (
              <div className="timeline-list">
                {stats.recentInteractions.map((act) => {
                  const student = act.student;
                  const sName = student ? `${student.firstName} ${student.lastName}` : 'Assigned Student';
                  return (
                    <div key={act._id} className="timeline-item">
                      <div className="timeline-time-col" style={{ minWidth: '90px', color: 'var(--text-muted)' }}>
                        {formatDate(act.date || act.createdAt)}
                      </div>
                      <div className="timeline-content">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{sName}</span>
                          <span className="badge badge-purple" style={{ fontSize: '0.68rem' }}>
                            {act.type || 'INTERACTION'}
                          </span>
                        </div>
                        <div className="timeline-desc">
                          {act.notes || 'Recorded interaction milestone'}
                        </div>
                      </div>
                      {student?._id && (
                        <Link
                          to={`/coordinator/students/${student._id}`}
                          className="btn btn-sm btn-outline"
                          style={{ padding: '3px 8px', fontSize: '0.74rem' }}
                        >
                          View
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Activity}
                title="No recent interactions"
                description="Recorded student interactions and session notes will appear here."
              />
            )}
          </div>
        </div>

        {/* Risk Distribution Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Risk Health Breakdown</h3>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Critical */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--danger-text)' }}>Critical Risk</span>
                  <span style={{ fontWeight: 700 }}>{riskDist.critical || 0}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{
                    width: `${stats?.totalStudents ? ((riskDist.critical || 0) / stats.totalStudents) * 100 : 0}%`,
                    height: '100%',
                    backgroundColor: 'var(--danger)'
                  }} />
                </div>
              </div>

              {/* High */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: '#e11d48' }}>High Risk</span>
                  <span style={{ fontWeight: 700 }}>{riskDist.high || 0}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{
                    width: `${stats?.totalStudents ? ((riskDist.high || 0) / stats.totalStudents) * 100 : 0}%`,
                    height: '100%',
                    backgroundColor: '#e11d48'
                  }} />
                </div>
              </div>

              {/* Medium */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--warning-text)' }}>Medium Risk</span>
                  <span style={{ fontWeight: 700 }}>{riskDist.medium || 0}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{
                    width: `${stats?.totalStudents ? ((riskDist.medium || 0) / stats.totalStudents) * 100 : 0}%`,
                    height: '100%',
                    backgroundColor: 'var(--warning)'
                  }} />
                </div>
              </div>

              {/* Low */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--success-text)' }}>Low / On Track</span>
                  <span style={{ fontWeight: 700 }}>{riskDist.low || 0}</span>
                </div>
                <div style={{ height: '8px', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{
                    width: `${stats?.totalStudents ? ((riskDist.low || 0) / stats.totalStudents) * 100 : 0}%`,
                    height: '100%',
                    backgroundColor: 'var(--success)'
                  }} />
                </div>
              </div>
            </div>

            <div style={{
              marginTop: '22px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Assigned Center Status</span>
              <span className="badge badge-low">
                Active Monitoring
              </span>
            </div>
          </div>
        </div>
      </div>

      <Chatbot />
    </div>
  );
};

export default CoordinatorDashboard;
