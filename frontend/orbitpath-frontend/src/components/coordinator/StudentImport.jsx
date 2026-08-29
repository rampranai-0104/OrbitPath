import React, { useState, useRef } from 'react';
import importService from '../../services/importService';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle,
  AlertTriangle,
  FileText,
  Download,
  X,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

export const StudentImport = ({ onImportSuccess }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [importResult, setImportResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef(null);

  const allowedExtensions = ['.csv', '.xlsx', '.xls'];

  const validateFile = (file) => {
    setErrorMsg('');
    if (!file) return false;

    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setErrorMsg('Invalid file format. Please upload a .csv, .xlsx, or .xls file.');
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('File size exceeds the 10MB limit.');
      return false;
    }

    return true;
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      setImportResult(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      setImportResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setErrorMsg('');
    setUploadProgress(10);

    try {
      const response = await importService.uploadStudentFile(
        selectedFile,
        (progress) => setUploadProgress(progress)
      );

      setImportResult(response);
      onImportSuccess?.(response);
    } catch (err) {
      console.error('Import upload error:', err);
      setErrorMsg(err.response?.data?.message || err.message || 'File upload failed. Please verify format.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setImportResult(null);
    setErrorMsg('');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Generate downloadable sample CSV for the coordinator
  const handleDownloadSample = () => {
    const csvContent =
      'rollNo,firstName,lastName,email,phone,grade,section,attendance,academicScore\n' +
      'STU202611,Arjun,Kumar,arjun.kumar2026@example.com,+91 9876543211,Grade 10,A,88,82\n' +
      'STU202612,Priya,Sharma,priya.sharma2026@example.com,+91 9876543212,Grade 10,B,92,85\n' +
      'STU202613,Rohan,Verma,rohan.verma2026@example.com,+91 9876543213,Grade 10,A,68,59\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'orbitpath_students_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      {/* Sample Download Prompt */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 20px',
        backgroundColor: '#ffffff',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <FileText size={20} style={{ color: 'var(--primary)' }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Need the spreadsheet format?</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Download our sample template containing the exact required headers and format.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDownloadSample}
          className="btn btn-sm btn-outline-primary"
          style={{ gap: '6px' }}
        >
          <Download size={14} />
          Download Sample CSV
        </button>
      </div>

      {errorMsg && (
        <div className="error-banner" style={{ marginBottom: '20px' }}>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Upload Box (Visible before import completion) */}
      {!importResult ? (
        <div className="card">
          <div className="card-body" style={{ padding: '32px 24px' }}>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !isUploading && fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${isDragging ? 'var(--primary)' : 'var(--border-medium)'}`,
                backgroundColor: isDragging ? 'var(--primary-light)' : '#fafbfc',
                borderRadius: 'var(--radius-xl)',
                padding: '44px 24px',
                textAlign: 'center',
                cursor: isUploading ? 'not-allowed' : 'pointer',
                transition: 'var(--transition)'
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
                disabled={isUploading}
              />

              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: '#ffffff',
                color: 'var(--primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-sm)',
                marginBottom: '16px'
              }}>
                <UploadCloud size={30} />
              </div>

              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                Drag and drop your spreadsheet here
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Supports .CSV, .XLSX, and .XLS files (up to 10MB)
              </p>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={isUploading}
              >
                Browse File from Computer
              </button>
            </div>

            {/* Selected File Card */}
            {selectedFile && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '20px',
                padding: '14px 18px',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <FileSpreadsheet size={24} style={{ color: 'var(--primary)' }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{selectedFile.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isUploading}
                    className="icon-btn"
                    title="Remove file"
                    style={{ width: '32px', height: '32px' }}
                  >
                    <X size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="btn btn-primary"
                    style={{ gap: '8px' }}
                  >
                    {isUploading ? (
                      `Uploading (${uploadProgress}%)`
                    ) : (
                      <>
                        Start Import
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Upload Progress Bar */}
            {isUploading && (
              <div style={{ marginTop: '16px' }}>
                <div style={{
                  height: '6px',
                  backgroundColor: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-full)',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${uploadProgress}%`,
                    height: '100%',
                    backgroundColor: 'var(--primary)',
                    transition: 'width 0.3s ease-in-out'
                  }} />
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '4px' }}>
                  Processing and generating student accounts...
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Results Section */
        <div className="card">
          <div className="card-header" style={{ backgroundColor: '#fafbfc' }}>
            <div className="card-title-group">
              <CheckCircle size={22} style={{ color: 'var(--success)' }} />
              <div>
                <h3 className="card-title">Bulk Import Complete</h3>
                <span className="card-subtitle">The student roster was processed by the backend</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-sm btn-outline"
              style={{ gap: '6px' }}
            >
              <RefreshCw size={14} />
              Import Another File
            </button>
          </div>

          <div className="card-body">
            {/* KPI Summary Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
              gap: '14px',
              marginBottom: '28px'
            }}>
              <div style={{ padding: '16px', backgroundColor: '#fafbfc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block' }}>TOTAL ROWS</span>
                <span style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {importResult.summary?.total ?? 0}
                </span>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--success-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--success-border)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--success-text)', display: 'block' }}>SUCCESSFULLY CREATED</span>
                <span style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--success-text)' }}>
                  {importResult.summary?.created ?? 0}
                </span>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--warning-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--warning-border)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--warning-text)', display: 'block' }}>SKIPPED / DUPLICATES</span>
                <span style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--warning-text)' }}>
                  {importResult.summary?.skipped ?? 0}
                </span>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--primary-light)', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary-border)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)', display: 'block' }}>EMAILS DISPATCHED</span>
                <span style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--primary)' }}>
                  {importResult.summary?.emailsSent ?? 0}
                </span>
              </div>
            </div>

            {/* Errors / Skipped List Table */}
            {importResult.errors && importResult.errors.length > 0 && (
              <div>
                <h4 style={{
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: 'var(--text-main)',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <AlertTriangle size={16} style={{ color: 'var(--warning)' }} />
                  Skipped / Unprocessed Rows Breakdown ({importResult.errors.length})
                </h4>

                <div className="table-responsive" style={{ maxHeight: '300px' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Row #</th>
                        <th>Roll Number</th>
                        <th>Email</th>
                        <th>Reason for Skip</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importResult.errors.map((err, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600 }}>{err.row || i + 1}</td>
                          <td><code>{err.rollNo || 'N/A'}</code></td>
                          <td>{err.email || 'N/A'}</td>
                          <td style={{ color: 'var(--danger-text)', fontWeight: 500 }}>
                            {err.reason || err.message || 'Validation error'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentImport;
