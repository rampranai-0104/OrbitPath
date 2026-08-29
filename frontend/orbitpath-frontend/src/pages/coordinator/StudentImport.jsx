import React from 'react';
import { Link } from 'react-router-dom';
import StudentImportComponent from '../../components/coordinator/StudentImport';
import { FileSpreadsheet, ArrowLeft, Users, ShieldCheck, Mail } from 'lucide-react';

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
            Upload student cohorts via CSV or Excel spreadsheet. Accounts will be automatically created with activation invitations.
          </p>
        </div>

        <Link to="/coordinator/students" className="btn btn-secondary" style={{ gap: '6px' }}>
          <Users size={16} />
          View All Students
        </Link>
      </div>

      {/* Info Callout Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          padding: '16px 20px',
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-light)',
          display: 'flex',
          gap: '12px'
        }}>
          <ShieldCheck size={20} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Automatic Account Security</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Pending student user accounts are generated with secure SHA-256 activation tokens.
            </div>
          </div>
        </div>

        <div style={{
          padding: '16px 20px',
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-light)',
          display: 'flex',
          gap: '12px'
        }}>
          <Mail size={20} style={{ color: 'var(--success)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Automated Password Setup Email</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Each newly added student automatically receives their password activation link.
            </div>
          </div>
        </div>
      </div>

      {/* Import Drag and Drop Component */}
      <StudentImportComponent />
    </div>
  );
};

export default StudentImport;
