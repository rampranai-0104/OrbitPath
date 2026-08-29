import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import alertService from '../../services/alertService';
import coordinatorService from '../../services/coordinatorService';
import AlertCard from '../../components/coordinator/AlertCard';
import RiskBadge from '../../components/coordinator/RiskBadge';
import FollowUpForm from '../../components/coordinator/FollowUpForm';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import {
  AlertTriangle,
  Search,
  CheckCircle2,
  CalendarPlus,
  ArrowRight,
  TrendingDown,
  UserX,
  Clock
} from 'lucide-react';
import { getInitials } from '../../utils/formatters';

export const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [highRiskStudents, setHighRiskStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Follow-up modal state
  const [selectedStudentForFollowup, setSelectedStudentForFollowup] = useState(null);

  const fetchAlertsAndRiskStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch system alerts
      const alertData = await alertService.getAlerts();
      setAlerts(Array.isArray(alertData) ? alertData : []);

      // 2. Fetch high and critical risk students
      try {
        const crit = await coordinatorService.getStudents({ riskLevel: 'CRITICAL' });
        const high = await coordinatorService.getStudents({ riskLevel: 'HIGH' });
        const med = await coordinatorService.getStudents({ riskLevel: 'MEDIUM' });
        setHighRiskStudents([...(crit || []), ...(high || []), ...(med || [])]);
      } catch (e) {
        console.warn('Failed to load risk students:', e);
      }
    } catch (err) {
      console.error('Error fetching alerts:', err);
      setError(err.response?.data?.message || err.message || 'Unable to load alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlertsAndRiskStudents();
  }, []);

  const handleResolveAlert = async (alertId) => {
    try {
      await alertService.markAsRead(alertId);
      setAlerts((prev) =>
        prev.map((a) => (a._id === alertId ? { ...a, isRead: true } : a))
      );
    } catch (err) {
      console.error('Error resolving alert:', err);
    }
  };

  // Filter alerts by search and severity
  const filteredAlerts = alerts.filter((a) => {
    const matchesSeverity = !severityFilter || a.severity === severityFilter;
    const studentName = a.student ? `${a.student.firstName} ${a.student.lastName}` : '';
    const matchesSearch =
      !search ||
      a.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.message?.toLowerCase().includes(search.toLowerCase()) ||
      studentName.toLowerCase().includes(search.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  // Filter high risk students
  const filteredStudents = highRiskStudents.filter((s) => {
    const name = `${s.firstName} ${s.lastName} ${s.rollNo}`;
    return !search || name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div>
      {/* Page Title */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
          Attention Needed
        </h1>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Prioritize students and trigger proactive interventions before attendance drops or academic decline escalate.
        </p>
      </div>

      {/* Filter and Search */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-body" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: '240px' }}>
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search alerts or student name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ minWidth: '150px' }}>
              <select
                className="form-select"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                aria-label="Filter severity"
              >
                <option value="">All Severities</option>
                <option value="high">High Severity</option>
                <option value="medium">Medium Severity</option>
                <option value="low">Low Severity</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <Loader message="Analyzing student risks and alerts..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchAlertsAndRiskStudents} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* Action-Oriented Student Triage Table */}
          <div className="card">
            <div className="card-header">
              <div className="card-title-group">
                <AlertTriangle size={20} style={{ color: 'var(--danger)' }} />
                <div>
                  <h3 className="card-title">Students Flagged for Intervention ({filteredStudents.length})</h3>
                  <span className="card-subtitle">Immediate diagnosis: "What is wrong? How serious is it? What should I do?"</span>
                </div>
              </div>
            </div>

            <div className="card-body" style={{ padding: 0 }}>
              {filteredStudents.length > 0 ? (
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Risk Level</th>
                        <th>Identified Issue</th>
                        <th>Attendance</th>
                        <th>Score</th>
                        <th>Recommended Action</th>
                        <th style={{ textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((s) => {
                        const fullName = `${s.firstName} ${s.lastName}`;
                        const att = s.attendancePercentage ?? 100;
                        const perf = s.performanceScore ?? 75;

                        // Diagnose primary issue
                        let issueText = 'Attendance drop below threshold';
                        let recommendedAction = 'Schedule Counseling Session';
                        if (att < 75) {
                          issueText = 'Critical attendance deficit';
                          recommendedAction = 'Call student & schedule guardian meeting';
                        } else if (perf < 60) {
                          issueText = 'Academic test scores dropped';
                          recommendedAction = 'Assign tutoring support plan';
                        } else if (s.riskLevel === 'HIGH' || s.riskLevel === 'CRITICAL') {
                          issueText = 'High composite risk score';
                          recommendedAction = 'Immediate 1-on-1 check-in';
                        }

                        return (
                          <tr key={s._id}>
                            <td>
                              <div className="student-meta-cell">
                                <div className="student-avatar">
                                  {getInitials(s.firstName, s.lastName)}
                                </div>
                                <div>
                                  <div className="student-name-text">{fullName}</div>
                                  <div className="student-sub-text">{s.rollNo} &bull; {s.grade}</div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <RiskBadge level={s.riskLevel} />
                            </td>
                            <td>
                              <span style={{ fontSize: '0.84rem', fontWeight: 500, color: 'var(--danger-text)' }}>
                                {issueText}
                              </span>
                            </td>
                            <td>
                              <span style={{
                                fontWeight: 600,
                                color: att < 75 ? 'var(--danger-text)' : att < 85 ? 'var(--warning-text)' : 'inherit'
                              }}>
                                {att}%
                              </span>
                            </td>
                            <td>
                              <span style={{ fontWeight: 600 }}>{perf}/100</span>
                            </td>
                            <td>
                              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                {recommendedAction}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => setSelectedStudentForFollowup(s._id)}
                                  title="Schedule quick follow-up"
                                >
                                  <CalendarPlus size={14} />
                                  Follow-up
                                </button>
                                <Link
                                  to={`/coordinator/students/${s._id}`}
                                  className="btn btn-sm btn-primary"
                                >
                                  View Student
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ padding: '36px 20px', textAlign: 'center' }}>
                  <CheckCircle2 size={36} style={{ color: 'var(--success)', margin: '0 auto 12px' }} />
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 600 }}>No High-Risk Flagged Students</h4>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    All students are currently maintaining healthy academic and attendance metrics.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* System Alerts Feed */}
          {filteredAlerts.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '14px' }}>
                System Generated Alerts ({filteredAlerts.length})
              </h3>
              <div>
                {filteredAlerts.map((alert) => (
                  <AlertCard
                    key={alert._id}
                    alert={alert}
                    onResolve={handleResolveAlert}
                    onScheduleFollowup={(studentId) => setSelectedStudentForFollowup(studentId)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Follow-up Scheduling Modal */}
      {selectedStudentForFollowup && (
        <FollowUpForm
          isOpen={Boolean(selectedStudentForFollowup)}
          onClose={() => setSelectedStudentForFollowup(null)}
          initialStudentId={selectedStudentForFollowup}
          onSuccess={() => {
            setSelectedStudentForFollowup(null);
            fetchAlertsAndRiskStudents();
          }}
        />
      )}
    </div>
  );
};

export default Alerts;
