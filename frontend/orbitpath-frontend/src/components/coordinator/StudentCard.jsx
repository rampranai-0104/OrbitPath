import React from 'react';
import { Link } from 'react-router-dom';
import RiskBadge from './RiskBadge';
import { getInitials } from '../../utils/formatters';
import { ChevronRight, Mail, Phone } from 'lucide-react';

export const StudentCard = ({ student }) => {
  const fullName = `${student.firstName} ${student.lastName}`;
  const initials = getInitials(student.firstName, student.lastName);
  const centerName = student.learningCenter?.name || 'Assigned Center';
  const att = student.attendancePercentage ?? 100;
  const perf = student.performanceScore ?? 75;

  return (
    <div className="card" style={{ marginBottom: '14px' }}>
      <div className="card-body" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="student-avatar" style={{ width: '42px', height: '42px' }}>
              {initials}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{fullName}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {student.rollNo} &bull; {student.grade || '—'}
              </div>
            </div>
          </div>
          <RiskBadge level={student.riskLevel} size="small" />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          padding: '10px 0',
          borderTop: '1px solid var(--border-light)',
          borderBottom: '1px solid var(--border-light)',
          marginBottom: '12px',
          fontSize: '0.82rem'
        }}>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Attendance</span>
            <span style={{ fontWeight: 600, color: att < 75 ? 'var(--danger-text)' : 'inherit' }}>{att}%</span>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Performance</span>
            <span style={{ fontWeight: 600 }}>{perf}/100</span>
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Learning Center</span>
            <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{centerName}</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '8px', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {student.phone && <span>{student.phone}</span>}
          </div>
          <Link
            to={`/coordinator/students/${student._id}`}
            className="btn btn-sm btn-primary"
            style={{ gap: '4px' }}
          >
            View Details
            <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentCard;
