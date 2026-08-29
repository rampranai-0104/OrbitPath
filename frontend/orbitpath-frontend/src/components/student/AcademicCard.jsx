import React from 'react';
import '../styles/AcademicCard.css';
import Button from '../shared/Button';

const AcademicCard = ({ record, onEdit = null }) => {
  if (!record) return null;

  return (
    <div className="academic-card">
      <div className="card-header">
        <div>
          <h3>{record.className || record.term || 'Academic Record'}</h3>
          <p className="card-subtitle">{record.academicYear}</p>
        </div>
        {record.gpa !== undefined && record.gpa !== null && (
          <span className="gpa-badge">GPA: {record.gpa}</span>
        )}
      </div>

      <div className="card-body">
        <div className="stats-row">
          <div className="mini-stat">
            <span className="label">Percentage</span>
            <span className="value-highlight">{record.percentage !== undefined ? `${record.percentage}%` : 'N/A'}</span>
          </div>

          {(record.totalMarks !== undefined || record.maxTotalMarks !== undefined) && (
            <div className="mini-stat">
              <span className="label">Total Marks</span>
              <span className="value">{record.totalMarks ?? 0} / {record.maxTotalMarks ?? 100}</span>
            </div>
          )}

          <div className="mini-stat">
            <span className="label">Attendance</span>
            <span className="value">{record.attendance !== undefined ? `${record.attendance}%` : 'N/A'}</span>
          </div>
        </div>

        {record.subjects && record.subjects.length > 0 && (
          <div className="subjects-section">
            <h4>Subject Scores:</h4>
            <div className="subjects-table">
              <div className="table-header">
                <span>Subject</span>
                <span>Marks</span>
                <span>Grade</span>
              </div>
              {record.subjects.map((subject, idx) => {
                const marksVal = subject.marksObtained ?? subject.marks ?? '-';
                const maxVal = subject.maxMarks ?? 100;
                return (
                  <div key={idx} className="subject-row">
                    <span className="subject-name">{subject.name || `Subject ${idx + 1}`}</span>
                    <span className="subject-marks">{marksVal} / {maxVal}</span>
                    <span className={`grade-tag grade-${(subject.grade || '').toLowerCase()}`}>
                      {subject.grade || '-'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {record.remarks && (
          <div className="remarks">
            <strong>Remarks:</strong>
            <p>{record.remarks}</p>
          </div>
        )}

        {onEdit && (
          <div className="card-footer-actions">
            <Button variant="secondary" className="btn-small" onClick={() => onEdit(record)}>
              ✏️ Edit Record
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AcademicCard;
