import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, AlertTriangle, CheckCircle, ChevronRight } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const AlertCard = ({ alert, onResolve, _onScheduleFollowup }) => {
  const isHigh = alert.severity === 'high';
  const isMedium = alert.severity === 'medium';

  const student = alert.student;
  const studentName = student ? `${student.firstName} ${student.lastName}` : 'Assigned Student';
  const studentId = student?._id;

  return (
    <div
      className="card"
      style={{
        borderLeft: `4px solid ${isHigh ? 'var(--danger)' : isMedium ? 'var(--warning)' : 'var(--info)'}`,
        marginBottom: '16px'
      }}
    >
      <div className="card-body" style={{ padding: '18px 22px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: isHigh ? 'var(--danger-bg)' : isMedium ? 'var(--warning-bg)' : 'var(--info-bg)',
              color: isHigh ? 'var(--danger)' : isMedium ? 'var(--warning)' : 'var(--info)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              {isHigh ? <AlertCircle size={20} /> : <AlertTriangle size={20} />}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h4 style={{ fontSize: '0.98rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  {alert.title}
                </h4>
                <span className={`badge ${isHigh ? 'badge-critical' : isMedium ? 'badge-medium' : 'badge-neutral'}`}>
                  {alert.severity ? alert.severity.toUpperCase() : 'ALERT'}
                </span>
                {alert.isRead && (
                  <span className="badge badge-low" style={{ fontSize: '0.7rem' }}>
                    Resolved
                  </span>
                )}
              </div>

              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                {alert.message}
              </p>

              {/* Associated Student Info */}
              {student && (
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '10px',
                  padding: '4px 10px',
                  backgroundColor: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)'
                }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{studentName}</span>
                  <span>&bull;</span>
                  <span>Roll: {student.rollNo}</span>
                  {student.riskLevel && (
                    <>
                      <span>&bull;</span>
                      <span style={{ fontWeight: 600, color: isHigh ? 'var(--danger-text)' : 'inherit' }}>
                        {student.riskLevel} Risk
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {formatDate(alert.createdAt)}
            </span>

            <div style={{ display: 'flex', gap: '8px' }}>
              {!alert.isRead && onResolve && (
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => onResolve(alert._id)}
                  title="Mark as resolved / read"
                >
                  <CheckCircle size={14} />
                  Resolve
                </button>
              )}

              {studentId && (
                <Link
                  to={`/coordinator/students/${studentId}`}
                  className="btn btn-sm btn-outline"
                >
                  View Student
                  <ChevronRight size={14} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertCard;
