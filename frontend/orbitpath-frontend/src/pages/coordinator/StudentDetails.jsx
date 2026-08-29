import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import coordinatorService from '../../services/coordinatorService';
import performanceService from '../../services/performanceService';
import interactionService from '../../services/interactionService';
import supportPlanService from '../../services/supportPlanService';
import followUpService from '../../services/followUpService';
import alertService from '../../services/alertService';
import RiskBadge from '../../components/coordinator/RiskBadge';
import PerformanceCard from '../../components/coordinator/PerformanceCard';
import InteractionForm from '../../components/coordinator/InteractionForm';
import SupportPlanForm from '../../components/coordinator/SupportPlanForm';
import FollowUpForm from '../../components/coordinator/FollowUpForm';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Calendar,
  MessageSquarePlus,
  CalendarPlus,
  HeartHandshake,
  CheckCircle2,
  Clock,
  CheckSquare,
  AlertCircle
} from 'lucide-react';
import { formatDate, formatTime, getInitials } from '../../utils/formatters';

export const StudentDetails = () => {
  const { id } = useParams();

  const [student, setStudent] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [interactions, setInteractions] = useState([]);
  const [supportPlans, setSupportPlans] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const [activeTab, setActiveTab] = useState('performance'); // 'performance' | 'support' | 'interactions' | 'followups' | 'alerts'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [showInteractionModal, setShowInteractionModal] = useState(false);
  const [showSupportPlanModal, setShowSupportPlanModal] = useState(false);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);

  const fetchAllStudentData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Student profile
      const studentDoc = await coordinatorService.getStudentById(id);
      setStudent(studentDoc);

      // 2. Fetch Performance details
      try {
        const perf = await performanceService.getStudentPerformance(id);
        setPerformanceData(perf);
      } catch (e) {
        console.warn('Could not fetch performance details:', e);
      }

      // 3. Fetch Interactions for student
      try {
        const inters = await interactionService.getInteractions(id);
        setInteractions(Array.isArray(inters) ? inters : []);
      } catch (e) {
        console.warn('Could not fetch interactions:', e);
      }

      // 4. Fetch Support Plans for student
      try {
        const plans = await supportPlanService.getSupportPlans(id);
        setSupportPlans(Array.isArray(plans) ? plans : []);
      } catch (e) {
        console.warn('Could not fetch support plans:', e);
      }

      // 5. Fetch Follow-ups
      try {
        const allFollowUps = await followUpService.getFollowUps();
        const studentFollowUps = (allFollowUps || []).filter(
          (f) => f.student?._id === id || f.student === id
        );
        setFollowUps(studentFollowUps);
      } catch (e) {
        console.warn('Could not fetch follow-ups:', e);
      }

      // 6. Fetch Alerts for student
      try {
        const allAlerts = await alertService.getAlerts();
        const studentAlerts = (allAlerts || []).filter(
          (a) => a.student?._id === id || a.student === id
        );
        setAlerts(studentAlerts);
      } catch (e) {
        console.warn('Could not fetch alerts:', e);
      }
    } catch (err) {
      console.error('Error loading student details:', err);
      setError(err.response?.data?.message || err.message || 'Unable to load student profile.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAllStudentData();
  }, [fetchAllStudentData]);

  if (loading) {
    return <Loader fullPage message="Loading student profile & 360° record..." />;
  }

  if (error || !student) {
    return (
      <div style={{ padding: '24px 0' }}>
        <ErrorMessage message={error || 'Student not found.'} onRetry={fetchAllStudentData} />
        <Link to="/coordinator/students" className="btn btn-secondary" style={{ marginTop: '16px' }}>
          &larr; Back to Students List
        </Link>
      </div>
    );
  }

  const fullName = `${student.firstName} ${student.lastName}`;
  const initials = getInitials(student.firstName, student.lastName);
  const centerName = student.learningCenter?.name || 'Assigned Learning Center';

  return (
    <div>
      {/* Back button */}
      <div style={{ marginBottom: '16px' }}>
        <Link
          to="/coordinator/students"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            fontWeight: 500
          }}
        >
          <ArrowLeft size={16} />
          Back to Students
        </Link>
      </div>

      {/* Header Profile Card */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-body" style={{ padding: '28px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '20px'
          }}>
            {/* Student Info */}
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <div
                className="student-avatar"
                style={{
                  width: '64px',
                  height: '64px',
                  fontSize: '1.4rem',
                  boxShadow: '0 4px 10px rgba(99, 102, 241, 0.2)'
                }}
              >
                {initials}
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {fullName}
                  </h1>
                  <RiskBadge level={student.riskLevel} />
                  <span className="badge badge-neutral" style={{ fontSize: '0.72rem' }}>
                    {student.status || 'ACTIVE'}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  marginTop: '8px',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  flexWrap: 'wrap'
                }}>
                  <span><strong>Roll No:</strong> {student.rollNo}</span>
                  <span>&bull;</span>
                  <span><strong>Grade:</strong> {student.grade || '—'}{student.section ? ` (Sec ${student.section})` : ''}</span>
                  <span>&bull;</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Building2 size={14} style={{ color: 'var(--text-muted)' }} />
                    {centerName}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  marginTop: '6px',
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                  flexWrap: 'wrap'
                }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Mail size={13} />
                    {student.email}
                  </span>
                  {student.phone && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={13} />
                      {student.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => setShowInteractionModal(true)}
                style={{ gap: '6px' }}
              >
                <MessageSquarePlus size={15} />
                Log Interaction
              </button>

              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setShowFollowUpModal(true)}
                style={{ gap: '6px' }}
              >
                <CalendarPlus size={15} />
                Schedule Follow-up
              </button>

              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() => setShowSupportPlanModal(true)}
                style={{ gap: '6px' }}
              >
                <HeartHandshake size={15} />
                New Support Plan
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          gap: '4px',
          padding: '0 24px',
          borderTop: '1px solid var(--border-light)',
          backgroundColor: '#fafbfc',
          overflowX: 'auto'
        }}>
          {[
            { id: 'performance', label: 'Performance & Academics' },
            { id: 'support', label: `Support Plans (${supportPlans.length})` },
            { id: 'interactions', label: `Interactions (${interactions.length})` },
            { id: 'followups', label: `Follow-ups (${followUps.length})` },
            { id: 'alerts', label: `Alerts (${alerts.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 16px',
                border: 'none',
                background: 'none',
                fontSize: '0.86rem',
                fontWeight: activeTab === tab.id ? 600 : 500,
                color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
                borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Panels */}
      {activeTab === 'performance' && (
        <PerformanceCard performanceData={performanceData} student={student} />
      )}

      {activeTab === 'support' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Intervention & Support Plans</h3>
              <span className="card-subtitle">Personalized academic and counseling milestones</span>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setShowSupportPlanModal(true)}
            >
              <HeartHandshake size={14} />
              Create Plan
            </button>
          </div>

          <div className="card-body">
            {supportPlans.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {supportPlans.map((plan) => (
                  <div
                    key={plan._id}
                    style={{
                      padding: '18px',
                      backgroundColor: '#fafbfc',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-light)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                            {plan.objective}
                          </h4>
                          <span className={`badge ${plan.status === 'COMPLETED' ? 'badge-low' : 'badge-purple'}`} style={{ fontSize: '0.7rem' }}>
                            {plan.status}
                          </span>
                        </div>
                        {plan.description && (
                          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            {plan.description}
                          </p>
                        )}
                      </div>

                      {plan.targetDate && (
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Target: {formatDate(plan.targetDate)}
                        </span>
                      )}
                    </div>

                    {/* Action checklist */}
                    {plan.actions && plan.actions.length > 0 && (
                      <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                        <span style={{ fontSize: '0.76rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                          Milestone Checklist ({plan.actions.filter((a) => a.completed).length}/{plan.actions.length})
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                          {plan.actions.map((act, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
                              <CheckCircle2
                                size={16}
                                style={{ color: act.completed ? 'var(--success)' : 'var(--border-medium)', flexShrink: 0 }}
                              />
                              <span style={{ textDecoration: act.completed ? 'line-through' : 'none', color: act.completed ? 'var(--text-muted)' : 'inherit' }}>
                                {act.title}
                              </span>
                              {act.dueDate && (
                                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                                  Due {formatDate(act.dueDate)}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={HeartHandshake}
                title="No active support plan"
                description="Create a structured intervention plan to help this student stay on track."
                actionText="Create Support Plan"
                onAction={() => setShowSupportPlanModal(true)}
              />
            )}
          </div>
        </div>
      )}

      {activeTab === 'interactions' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recorded Interactions</h3>
              <span className="card-subtitle">Chronological timeline of counseling and mentoring meetings</span>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setShowInteractionModal(true)}
            >
              <MessageSquarePlus size={14} />
              Log Interaction
            </button>
          </div>

          <div className="card-body">
            {interactions.length > 0 ? (
              <div className="timeline-list">
                {interactions.map((item) => (
                  <div key={item._id} className="timeline-item">
                    <div className="timeline-time-col" style={{ minWidth: '95px' }}>
                      <div style={{ fontWeight: 600 }}>{formatDate(item.date)}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{formatTime(item.date)}</div>
                    </div>

                    <div className="timeline-content">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span className="badge badge-purple" style={{ fontSize: '0.72rem' }}>
                          {item.type || 'COUNSELLING'}
                        </span>
                        {item.outcome && (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            &bull; Outcome: <strong style={{ color: 'var(--text-main)' }}>{item.outcome}</strong>
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        {item.notes}
                      </p>
                      {item.tags && item.tags.length > 0 && (
                        <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                          {item.tags.map((tag, idx) => (
                            <span key={idx} className="badge badge-neutral" style={{ fontSize: '0.68rem' }}>
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={MessageSquarePlus}
                title="No interactions logged yet"
                description="Log counseling, career guidance, or academic mentoring sessions with this student."
                actionText="Record First Interaction"
                onAction={() => setShowInteractionModal(true)}
              />
            )}
          </div>
        </div>
      )}

      {activeTab === 'followups' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Scheduled Follow-ups</h3>
              <span className="card-subtitle">Upcoming and historical check-in appointments</span>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setShowFollowUpModal(true)}
            >
              <CalendarPlus size={14} />
              Schedule Follow-up
            </button>
          </div>

          <div className="card-body">
            {followUps.length > 0 ? (
              <div className="timeline-list">
                {followUps.map((fu) => {
                  const isCompleted = fu.status === 'COMPLETED';
                  const isMissed = fu.status === 'MISSED';
                  return (
                    <div key={fu._id} className="timeline-item">
                      <div className="timeline-time-col">
                        <div>{formatTime(fu.scheduledDate)}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{formatDate(fu.scheduledDate)}</div>
                      </div>
                      <div className="timeline-content">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span className={`badge ${isCompleted ? 'badge-low' : isMissed ? 'badge-critical' : 'badge-medium'}`}>
                            {fu.status || 'PENDING'}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Priority: {fu.priority || 'medium'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--text-main)', fontWeight: 500 }}>
                          {fu.notes || 'Routine check-in'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={CalendarPlus}
                title="No follow-ups scheduled"
                description="Schedule a follow-up date to check back in with this student."
                actionText="Schedule Follow-up"
                onAction={() => setShowFollowUpModal(true)}
              />
            )}
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Student Risk Flags & Alerts</h3>
          </div>
          <div className="card-body">
            {alerts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {alerts.map((al) => (
                  <div
                    key={al._id}
                    style={{
                      padding: '16px',
                      backgroundColor: al.severity === 'high' ? 'var(--danger-bg)' : '#fafbfc',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px'
                    }}
                  >
                    <AlertCircle
                      size={20}
                      style={{ color: al.severity === 'high' ? 'var(--danger)' : 'var(--warning)', flexShrink: 0, marginTop: '2px' }}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{al.title}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {al.message}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                        Triggered on {formatDate(al.createdAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={CheckCircle2}
                title="No active alerts"
                description="This student has no active critical or warning flags."
              />
            )}
          </div>
        </div>
      )}

      {/* Modals with initial student ID prefilled */}
      <InteractionForm
        isOpen={showInteractionModal}
        onClose={() => setShowInteractionModal(false)}
        initialStudentId={id}
        onSuccess={fetchAllStudentData}
      />

      <SupportPlanForm
        isOpen={showSupportPlanModal}
        onClose={() => setShowSupportPlanModal(false)}
        initialStudentId={id}
        onSuccess={fetchAllStudentData}
      />

      <FollowUpForm
        isOpen={showFollowUpModal}
        onClose={() => setShowFollowUpModal(false)}
        initialStudentId={id}
        onSuccess={fetchAllStudentData}
      />
    </div>
  );
};

export default StudentDetails;
