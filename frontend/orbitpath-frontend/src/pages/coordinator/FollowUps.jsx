import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import followUpService from '../../services/followUpService';
import coordinatorService from '../../services/coordinatorService';
import FollowUpForm from '../../components/coordinator/FollowUpForm';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
  User
} from 'lucide-react';
import { formatDate, formatTime } from '../../utils/formatters';

export const FollowUps = () => {
  const [followUps, setFollowUps] = useState([]);
  const [students, setStudents] = useState([]);
  const [activeFilter, setActiveFilter] = useState('upcoming'); // 'upcoming' | 'overdue' | 'completed' | 'all'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchFollowUps = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await followUpService.getFollowUps();
      setFollowUps(Array.isArray(data) ? data : []);

      // Also pre-fetch students list for form selection
      try {
        const studentList = await coordinatorService.getStudents();
        setStudents(studentList || []);
      } catch {
        setStudents([]);
      }
    } catch (err) {
      console.error('Error loading follow-ups:', err);
      setError(err.response?.data?.message || err.message || 'Unable to load follow-ups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  const handleMarkCompleted = async (id) => {
    try {
      await followUpService.updateFollowUp(id, {
        status: 'COMPLETED',
        completedDate: new Date().toISOString()
      });
      setFollowUps((prev) =>
        prev.map((f) => (f._id === id ? { ...f, status: 'COMPLETED' } : f))
      );
    } catch (err) {
      console.error('Error completing follow-up:', err);
    }
  };

  const now = new Date();

  const categorizedFollowUps = followUps.filter((item) => {
    const isCompleted = item.status === 'COMPLETED';
    const isOverdue = !isCompleted && item.scheduledDate && new Date(item.scheduledDate) < now;

    if (activeFilter === 'upcoming') {
      return !isCompleted && !isOverdue;
    }
    if (activeFilter === 'overdue') {
      return isOverdue;
    }
    if (activeFilter === 'completed') {
      return isCompleted;
    }
    return true; // 'all'
  });

  const overdueCount = followUps.filter(
    (f) => f.status !== 'COMPLETED' && f.scheduledDate && new Date(f.scheduledDate) < now
  ).length;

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
            Student Follow-ups & Check-ins
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Maintain consistent student contact, monitor progress commitments, and resolve pending touchpoints.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
          style={{ gap: '6px' }}
        >
          <Plus size={16} />
          Schedule Follow-up
        </button>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '20px',
        borderBottom: '1px solid var(--border-light)',
        paddingBottom: '8px'
      }}>
        <button
          type="button"
          onClick={() => setActiveFilter('upcoming')}
          className={`btn btn-sm ${activeFilter === 'upcoming' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Upcoming
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('overdue')}
          className={`btn btn-sm ${activeFilter === 'overdue' ? 'btn-danger' : 'btn-secondary'}`}
        >
          Overdue {overdueCount > 0 && `(${overdueCount})`}
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('completed')}
          className={`btn btn-sm ${activeFilter === 'completed' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Completed
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`btn btn-sm ${activeFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >
          All Follow-ups ({followUps.length})
        </button>
      </div>

      {loading ? (
        <Loader message="Loading follow-up schedule..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchFollowUps} />
      ) : categorizedFollowUps.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CalendarClock}
            title={`No ${activeFilter} follow-ups`}
            description="There are no follow-up sessions matching this category."
            actionText="Schedule New Follow-up"
            onAction={() => setShowModal(true)}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {categorizedFollowUps.map((item) => {
            const student = item.student;
            const studentName = student ? `${student.firstName} ${student.lastName}` : 'Assigned Student';
            const isCompleted = item.status === 'COMPLETED';
            const isOverdue = !isCompleted && item.scheduledDate && new Date(item.scheduledDate) < now;

            return (
              <div
                key={item._id}
                className="card"
                style={{
                  borderLeft: `4px solid ${isCompleted ? 'var(--success)' : isOverdue ? 'var(--danger)' : 'var(--primary)'}`
                }}
              >
                <div className="card-body" style={{ padding: '18px 22px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: isCompleted ? 'var(--success-bg)' : isOverdue ? 'var(--danger-bg)' : 'var(--primary-light)',
                        color: isCompleted ? 'var(--success)' : isOverdue ? 'var(--danger)' : 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {isCompleted ? <CheckCircle2 size={20} /> : isOverdue ? <AlertCircle size={20} /> : <Clock size={20} />}
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                            {studentName}
                          </h4>
                          {student?.rollNo && (
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              ({student.rollNo})
                            </span>
                          )}
                          <span className={`badge ${isCompleted ? 'badge-low' : isOverdue ? 'badge-critical' : 'badge-purple'}`} style={{ fontSize: '0.72rem' }}>
                            {isCompleted ? 'COMPLETED' : isOverdue ? 'OVERDUE' : item.status || 'PENDING'}
                          </span>
                          <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
                            Priority: {item.priority || 'medium'}
                          </span>
                        </div>

                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                          {item.notes || 'Routine academic check-in'}
                        </p>

                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          marginTop: '8px',
                          fontSize: '0.78rem',
                          color: isOverdue ? 'var(--danger-text)' : 'var(--text-muted)',
                          fontWeight: isOverdue ? 600 : 400
                        }}>
                          <span>Scheduled for: {formatDate(item.scheduledDate)} at {formatTime(item.scheduledDate)}</span>
                          {student?.phone && (
                            <>
                              <span>&bull;</span>
                              <span>Phone: {student.phone}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      {!isCompleted && (
                        <button
                          type="button"
                          onClick={() => handleMarkCompleted(item._id)}
                          className="btn btn-sm btn-secondary"
                          style={{ gap: '4px' }}
                        >
                          <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />
                          Mark Done
                        </button>
                      )}

                      {student?._id && (
                        <Link
                          to={`/coordinator/students/${student._id}`}
                          className="btn btn-sm btn-outline"
                          style={{ gap: '4px' }}
                        >
                          Student Profile
                          <ChevronRight size={14} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Follow-up Modal */}
      <FollowUpForm
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        studentsList={students}
        onSuccess={fetchFollowUps}
      />
    </div>
  );
};

export default FollowUps;
