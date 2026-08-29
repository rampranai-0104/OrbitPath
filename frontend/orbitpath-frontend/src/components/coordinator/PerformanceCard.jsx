import React from 'react';
import RiskBadge from './RiskBadge';
import { Award, BookOpen, CalendarCheck, TrendingUp } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const PerformanceCard = ({ performanceData, student }) => {
  const att = student?.attendancePercentage ?? 100;
  const perf = student?.performanceScore ?? 75;
  const risk = student?.riskLevel ?? 'LOW';

  const academicRecords = performanceData?.academicRecords || [];

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title-group">
          <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
          <div>
            <h3 className="card-title">Performance & Academic Overview</h3>
            <span className="card-subtitle">Key metrics, attendance tracking, and examination records</span>
          </div>
        </div>
        <RiskBadge level={risk} />
      </div>

      <div className="card-body">
        {/* Core Metric Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          marginBottom: '24px'
        }}>
          {/* Attendance Metric */}
          <div style={{
            padding: '16px',
            backgroundColor: '#fafbfc',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-light)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <CalendarCheck size={16} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Attendance Rate
              </span>
            </div>
            <div style={{
              fontSize: '1.8rem',
              fontWeight: 700,
              color: att < 75 ? 'var(--danger)' : att < 85 ? 'var(--warning)' : 'var(--success)'
            }}>
              {att}%
            </div>
            <div style={{
              height: '6px',
              backgroundColor: 'var(--border-light)',
              borderRadius: 'var(--radius-full)',
              marginTop: '8px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${Math.min(att, 100)}%`,
                height: '100%',
                backgroundColor: att < 75 ? 'var(--danger)' : att < 85 ? 'var(--warning)' : 'var(--success)'
              }} />
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
              {att < 75 ? 'Critically low attendance' : att < 85 ? 'Requires monitoring' : 'Healthy attendance'}
            </span>
          </div>

          {/* Academic Performance Metric */}
          <div style={{
            padding: '16px',
            backgroundColor: '#fafbfc',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-light)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <BookOpen size={16} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Performance Score
              </span>
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {perf}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/100</span>
            </div>
            <div style={{
              height: '6px',
              backgroundColor: 'var(--border-light)',
              borderRadius: 'var(--radius-full)',
              marginTop: '8px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${Math.min(perf, 100)}%`,
                height: '100%',
                backgroundColor: perf < 60 ? 'var(--danger)' : perf < 75 ? 'var(--warning)' : 'var(--primary)'
              }} />
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
              Overall weighted academic score
            </span>
          </div>

          {/* Risk Level Summary */}
          <div style={{
            padding: '16px',
            backgroundColor: '#fafbfc',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-light)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Award size={16} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Risk Evaluation
              </span>
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: '6px' }}>
              <RiskBadge level={risk} />
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px', display: 'block' }}>
              {student?.riskScore !== undefined ? `Risk index: ${student.riskScore}` : 'Calculated automatically'}
            </span>
          </div>
        </div>

        {/* Academic Records Breakdown */}
        <div>
          <h4 style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '12px' }}>
            Academic Records & Term Results
          </h4>

          {academicRecords.length > 0 ? (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Term / Exam</th>
                    <th>Date</th>
                    <th>Score / Percentage</th>
                    <th>Attendance</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {academicRecords.map((rec) => (
                    <tr key={rec._id}>
                      <td style={{ fontWeight: 600 }}>{rec.term || rec.examName || 'Assessment'}</td>
                      <td>{formatDate(rec.date || rec.createdAt)}</td>
                      <td>
                        <span style={{
                          fontWeight: 600,
                          color: (rec.percentage || rec.score) < 60 ? 'var(--danger-text)' : 'inherit'
                        }}>
                          {rec.percentage || rec.score || '—'}%
                        </span>
                      </td>
                      <td>{rec.attendancePercentage ? `${rec.attendancePercentage}%` : '—'}</td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {rec.remarks || rec.notes || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{
              padding: '24px',
              textAlign: 'center',
              backgroundColor: '#fafbfc',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--border-medium)',
              color: 'var(--text-muted)',
              fontSize: '0.85rem'
            }}>
              No separate term exams recorded yet. Current scores are based on initial enrollment baseline.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PerformanceCard;
