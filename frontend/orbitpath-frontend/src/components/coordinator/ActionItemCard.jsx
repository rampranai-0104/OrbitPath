import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Calendar, User } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const ActionItemCard = ({ actionItem, onToggleStatus, _onDelete }) => {
  const isCompleted = actionItem.status === 'COMPLETED';
  const isHigh = actionItem.priority === 'high';
  const isMedium = actionItem.priority === 'medium';

  const isOverdue = actionItem.dueDate && new Date(actionItem.dueDate) < new Date() && !isCompleted;

  const student = actionItem.student;
  const studentName = student ? `${student.firstName} ${student.lastName}` : null;

  return (
    <div
      className="card"
      style={{
        opacity: isCompleted ? 0.75 : 1,
        transition: 'var(--transition)',
        marginBottom: '14px'
      }}
    >
      <div className="card-body" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <button
              type="button"
              onClick={() => onToggleStatus(actionItem._id, isCompleted ? 'TODO' : 'COMPLETED')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: isCompleted ? 'var(--success)' : 'var(--border-medium)',
                marginTop: '2px',
                display: 'flex'
              }}
              aria-label={isCompleted ? 'Mark incomplete' : 'Mark complete'}
            >
              <CheckCircle2 size={20} />
            </button>

            <div>
              <h4 style={{
                fontSize: '0.94rem',
                fontWeight: 600,
                color: isCompleted ? 'var(--text-muted)' : 'var(--text-main)',
                textDecoration: isCompleted ? 'line-through' : 'none'
              }}>
                {actionItem.title}
              </h4>

              {actionItem.description && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {actionItem.description}
                </p>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
                {student && (
                  <Link
                    to={`/coordinator/students/${student._id}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.78rem',
                      color: 'var(--primary)',
                      fontWeight: 500
                    }}
                  >
                    <User size={13} />
                    {studentName} ({student.rollNo})
                  </Link>
                )}

                {actionItem.dueDate && (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.78rem',
                    color: isOverdue ? 'var(--danger-text)' : 'var(--text-muted)',
                    fontWeight: isOverdue ? 600 : 400
                  }}>
                    <Calendar size={13} />
                    Due {formatDate(actionItem.dueDate)}
                    {isOverdue && ' (Overdue)'}
                  </span>
                )}

                <span className={`badge ${isHigh ? 'badge-high' : isMedium ? 'badge-medium' : 'badge-neutral'}`} style={{ fontSize: '0.7rem' }}>
                  {actionItem.priority ? actionItem.priority.toUpperCase() : 'MEDIUM'}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <span className={`badge ${isCompleted ? 'badge-low' : 'badge-neutral'}`} style={{ fontSize: '0.72rem' }}>
              {actionItem.status || 'TODO'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActionItemCard;
