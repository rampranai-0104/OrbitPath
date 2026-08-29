import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import supportPlanService from '../../services/supportPlanService';
import coordinatorService from '../../services/coordinatorService';
import SupportPlanForm from '../../components/coordinator/SupportPlanForm';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import {
  HeartHandshake,
  Plus,
  CheckCircle2,
  Calendar,
  ChevronRight,
  TrendingUp,
  User
} from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const SupportPlans = () => {
  const [plans, setPlans] = useState([]);
  const [students, setStudents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchPlans = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await supportPlanService.getSupportPlans();
      setPlans(Array.isArray(data) ? data : []);

      try {
        const studentList = await coordinatorService.getStudents();
        setStudents(studentList || []);
      } catch {
        setStudents([]);
      }
    } catch (err) {
      console.error('Error loading support plans:', err);
      setError(err.response?.data?.message || err.message || 'Unable to load support plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleToggleAction = async (planId, actionIdx) => {
    try {
      const targetPlan = plans.find((p) => p._id === planId);
      if (!targetPlan) return;

      const updatedActions = [...targetPlan.actions];
      updatedActions[actionIdx].completed = !updatedActions[actionIdx].completed;

      // Check if all are completed to update status
      const allDone = updatedActions.length > 0 && updatedActions.every((a) => a.completed);
      const newStatus = allDone ? 'COMPLETED' : targetPlan.status === 'COMPLETED' ? 'IN_PROGRESS' : targetPlan.status;

      await supportPlanService.updateSupportPlan(planId, {
        actions: updatedActions,
        status: newStatus
      });

      setPlans((prev) =>
        prev.map((p) =>
          p._id === planId ? { ...p, actions: updatedActions, status: newStatus } : p
        )
      );
    } catch (err) {
      console.error('Error updating milestone:', err);
    }
  };

  const handleUpdateStatus = async (planId, newStatus) => {
    try {
      await supportPlanService.updateSupportPlan(planId, { status: newStatus });
      setPlans((prev) =>
        prev.map((p) => (p._id === planId ? { ...p, status: newStatus } : p))
      );
    } catch (err) {
      console.error('Error updating plan status:', err);
    }
  };

  const filteredPlans = plans.filter((p) => !statusFilter || p.status === statusFilter);

  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Student Support & Intervention Plans
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Coordinate targeted academic recovery, mentor coaching, and milestone tracking.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
          style={{ gap: '6px' }}
        >
          <Plus size={16} />
          Create Support Plan
        </button>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['', 'IN_PROGRESS', 'PLANNED', 'COMPLETED', 'CANCELLED'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
          >
            {st ? st.replace('_', ' ') : 'All Plans'}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader message="Loading intervention plans..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchPlans} />
      ) : filteredPlans.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={HeartHandshake}
            title="No support plans found"
            description="Create structured recovery plans with defined objectives and milestone checklists."
            actionText="Create New Plan"
            onAction={() => setShowModal(true)}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {filteredPlans.map((plan) => {
            const student = plan.student;
            const studentName = student ? `${student.firstName} ${student.lastName}` : 'Assigned Student';
            const totalActions = plan.actions?.length || 0;
            const completedActions = plan.actions?.filter((a) => a.completed).length || 0;
            const percent = totalActions ? Math.round((completedActions / totalActions) * 100) : 0;

            const isCompleted = plan.status === 'COMPLETED';

            return (
              <div key={plan._id} className="card">
                <div className="card-body" style={{ padding: '22px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                          {plan.objective}
                        </h3>
                        <span className={`badge ${isCompleted ? 'badge-low' : 'badge-purple'}`}>
                          {plan.status || 'IN_PROGRESS'}
                        </span>
                        <span className="badge badge-neutral" style={{ fontSize: '0.72rem' }}>
                          Priority: {plan.priority || 'medium'}
                        </span>
                      </div>

                      {student && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', fontSize: '0.84rem' }}>
                          <User size={14} style={{ color: 'var(--text-muted)' }} />
                          <Link
                            to={`/coordinator/students/${student._id}`}
                            style={{ color: 'var(--primary)', fontWeight: 600 }}
                          >
                            {studentName} ({student.rollNo})
                          </Link>
                          {student.grade && <span style={{ color: 'var(--text-muted)' }}>&bull; {student.grade}</span>}
                        </div>
                      )}

                      {plan.description && (
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.5 }}>
                          {plan.description}
                        </p>
                      )}
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      {plan.targetDate && (
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                          Target: {formatDate(plan.targetDate)}
                        </span>
                      )}

                      <select
                        className="form-select"
                        value={plan.status}
                        onChange={(e) => handleUpdateStatus(plan._id, e.target.value)}
                        style={{ fontSize: '0.78rem', padding: '4px 8px', height: '32px' }}
                        aria-label="Update status"
                      >
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="PLANNED">Planned</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {totalActions > 0 && (
                    <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '6px' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                          Milestone Progress ({completedActions} of {totalActions} done)
                        </span>
                        <span style={{ fontWeight: 700, color: percent === 100 ? 'var(--success-text)' : 'var(--primary)' }}>
                          {percent}%
                        </span>
                      </div>
                      <div style={{ height: '6px', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div style={{
                          width: `${percent}%`,
                          height: '100%',
                          backgroundColor: percent === 100 ? 'var(--success)' : 'var(--primary)',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>

                      {/* Action Items List */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                        {plan.actions.map((action, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleToggleAction(plan._id, idx)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '8px 12px',
                              backgroundColor: action.completed ? 'var(--bg-subtle)' : '#ffffff',
                              border: '1px solid var(--border-light)',
                              borderRadius: 'var(--radius-sm)',
                              cursor: 'pointer'
                            }}
                          >
                            <CheckCircle2
                              size={16}
                              style={{ color: action.completed ? 'var(--success)' : 'var(--border-medium)', flexShrink: 0 }}
                            />
                            <span style={{
                              fontSize: '0.84rem',
                              textDecoration: action.completed ? 'line-through' : 'none',
                              color: action.completed ? 'var(--text-muted)' : 'var(--text-main)',
                              flex: 1
                            }}>
                              {action.title}
                            </span>
                            {action.dueDate && (
                              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                                Due {formatDate(action.dueDate)}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Support Plan Form Modal */}
      <SupportPlanForm
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        studentsList={students}
        onSuccess={fetchPlans}
      />
    </div>
  );
};

export default SupportPlans;
