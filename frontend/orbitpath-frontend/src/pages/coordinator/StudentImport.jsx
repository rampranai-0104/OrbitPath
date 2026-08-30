import React from 'react';
import { Link } from 'react-router-dom';
import StudentImportComponent from '../../components/coordinator/StudentImport';
import { ArrowLeft, Users } from 'lucide-react';

export const StudentImport = () => {
  return (
    <div>
      {/* Page Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Link
              to="/coordinator/students"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)'
              }}
            >
              <ArrowLeft size={14} />
              Students Directory
            </Link>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Bulk Student Onboarding & Import
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Upload student cohorts via CSV or Excel spreadsheet to automatically create accounts and sync center rosters.
          </p>
        </div>

        <Link to="/coordinator/students" className="btn btn-secondary" style={{ gap: '6px' }}>
          <Users size={16} />
          View All Students
        </Link>
      </div>

      {/* Clean Drag and Drop Import Component */}
      <StudentImportComponent />
    </div>
  );
};

export default StudentImport;
