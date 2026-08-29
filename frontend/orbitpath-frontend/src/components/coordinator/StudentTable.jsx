import React from 'react';
import { Link } from 'react-router-dom';
import RiskBadge from './RiskBadge';
import { getInitials } from '../../utils/formatters';
import { ChevronRight, ArrowUpRight } from 'lucide-react';

export const StudentTable = ({ students = [] }) => {
  return (
    <div className="table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Roll No</th>
            <th>Grade & Section</th>
            <th>Learning Center</th>
            <th>Attendance</th>
            <th>Performance</th>
            <th>Risk Level</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const fullName = `${student.firstName} ${student.lastName}`;
            const initials = getInitials(student.firstName, student.lastName);
            const centerName = student.learningCenter?.name || 'Assigned Center';
            const att = student.attendancePercentage ?? 100;
            const perf = student.performanceScore ?? 75;

            return (
              <tr key={student._id}>
                <td>
                  <div className="student-meta-cell">
                    <div className="student-avatar">
                      {initials}
                    </div>
                    <div>
                      <div className="student-name-text">{fullName}</div>
                      <div className="student-sub-text">{student.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {student.rollNo}
                  </span>
                </td>
                <td>
                  <span style={{ fontWeight: 500 }}>
                    {student.grade || '—'}{student.section ? ` - Sec ${student.section}` : ''}
                  </span>
                </td>
                <td>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
                    {centerName}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      flex: 1,
                      maxWidth: '60px',
                      height: '6px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: 'var(--bg-subtle)',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${Math.min(att, 100)}%`,
                        height: '100%',
                        backgroundColor: att < 75 ? 'var(--danger)' : att < 85 ? 'var(--warning)' : 'var(--success)',
                        borderRadius: 'var(--radius-full)'
                      }} />
                    </div>
                    <span style={{
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      color: att < 75 ? 'var(--danger-text)' : 'inherit'
                    }}>
                      {att}%
                    </span>
                  </div>
                </td>
                <td>
                  <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                    {perf}/100
                  </span>
                </td>
                <td>
                  <RiskBadge level={student.riskLevel} />
                </td>
                <td style={{ textAlign: 'right' }}>
                  <Link
                    to={`/coordinator/students/${student._id}`}
                    className="btn btn-sm btn-outline"
                    style={{ gap: '4px' }}
                  >
                    Details
                    <ChevronRight size={14} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default StudentTable;
