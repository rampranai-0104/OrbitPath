import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import EmptyState from '../../components/shared/EmptyState';
import AcademicCard from '../../components/student/AcademicCard';
import Button from '../../components/shared/Button';
import Modal from '../../components/shared/Modal';
import Input from '../../components/shared/Input';
import * as studentService from '../../services/studentService';
import '../styles/AcademicRecords.css';

const DEFAULT_SUBJECT = { name: '', marks: 80, grade: 'A' };

const AcademicRecords = () => {
  const { student } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [records, setRecords] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState(null);
  
  const [formData, setFormData] = useState({
    academicYear: '',
    className: '',
    term: '',
    percentage: '',
    attendance: '95',
    gpa: '',
    remarks: '',
    subjects: [{ ...DEFAULT_SUBJECT }]
  });

  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await studentService.getAcademicRecords();
        setRecords(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load academic records');
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [student]);

  const resetForm = () => {
    setFormData({
      academicYear: '',
      className: '',
      term: '',
      percentage: '',
      attendance: '95',
      gpa: '',
      remarks: '',
      subjects: [{ ...DEFAULT_SUBJECT }]
    });
    setEditingRecordId(null);
    setValidationErrors({});
    setError('');
  };

  const handleOpenAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEditModal = (record) => {
    setEditingRecordId(record._id);
    setFormData({
      academicYear: record.academicYear || '',
      className: record.className || record.term || '',
      term: record.term || record.className || '',
      percentage: record.percentage !== undefined ? String(record.percentage) : '',
      attendance: record.attendance !== undefined ? String(record.attendance) : '100',
      gpa: record.gpa !== undefined ? String(record.gpa) : '',
      remarks: record.remarks || '',
      subjects: record.subjects && record.subjects.length > 0
        ? record.subjects.map(s => ({
            name: s.name || '',
            marks: s.marksObtained ?? s.marks ?? 0,
            grade: s.grade || 'A'
          }))
        : [{ ...DEFAULT_SUBJECT }]
    });
    setValidationErrors({});
    setError('');
    setShowModal(true);
  };

  const handleSubjectChange = (index, field, value) => {
    const newSubjects = [...formData.subjects];
    newSubjects[index] = { ...newSubjects[index], [field]: value };
    
    // Auto-calculate percentage if marks updated
    if (field === 'marks') {
      const marksSum = newSubjects.reduce((sum, s) => sum + (Number(s.marks) || 0), 0);
      const avg = Math.round(marksSum / newSubjects.length);
      setFormData(prev => ({
        ...prev,
        subjects: newSubjects,
        percentage: String(avg)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        subjects: newSubjects
      }));
    }
  };

  const addSubjectRow = () => {
    setFormData(prev => ({
      ...prev,
      subjects: [...prev.subjects, { name: '', marks: 80, grade: 'A' }]
    }));
  };

  const removeSubjectRow = (index) => {
    if (formData.subjects.length <= 1) return;
    const newSubjects = formData.subjects.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      subjects: newSubjects
    }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.academicYear.trim()) errors.academicYear = 'Academic year is required (e.g. 2025-2026)';
    if (!formData.className.trim()) errors.className = 'Class / Term name is required';
    if (!formData.percentage || isNaN(Number(formData.percentage)) || Number(formData.percentage) < 0 || Number(formData.percentage) > 100) {
      errors.percentage = 'Percentage must be a number between 0 and 100';
    }
    if (formData.subjects.some(s => !s.name.trim())) {
      errors.subjects = 'All subjects must have a name';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveRecord = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    const payload = {
      academicYear: formData.academicYear.trim(),
      className: formData.className.trim(),
      term: formData.term.trim() || formData.className.trim(),
      percentage: Number(formData.percentage),
      attendance: formData.attendance ? Number(formData.attendance) : 100,
      gpa: formData.gpa ? Number(formData.gpa) : undefined,
      remarks: formData.remarks.trim(),
      subjects: formData.subjects.map(s => ({
        name: s.name.trim(),
        marks: Number(s.marks) || 0,
        marksObtained: Number(s.marks) || 0,
        maxMarks: 100,
        grade: s.grade || 'A'
      }))
    };

    try {
      if (editingRecordId) {
        await studentService.updateAcademicRecord(editingRecordId, payload);
        setSuccess('Academic record updated successfully!');
      } else {
        await studentService.createAcademicRecord(payload);
        setSuccess('Academic record added successfully!');
      }

      setShowModal(false);
      resetForm();

      const updated = await studentService.getAcademicRecords();
      setRecords(Array.isArray(updated) ? updated : []);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save academic record');
      console.error('Save record error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <Loader message="Loading academic records..." />;

  return (
    <div className="academic-records-page">
      <div className="page-header">
        <div className="header-text">
          <h1>Academic Records</h1>
          <p>Review term performance, grades, percentages, and subject marks</p>
        </div>
        <Button variant="primary" onClick={handleOpenAddModal}>
          ➕ Add Academic Record
        </Button>
      </div>

      {success && (
        <div className="success-banner">
          ✅ {success}
        </div>
      )}

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError('')}
        />
      )}

      <div className="records-container">
        {records.length > 0 ? (
          <div className="records-list">
            {records.map(record => (
              <AcademicCard 
                key={record._id} 
                record={record} 
                onEdit={handleOpenEditModal} 
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Academic Records"
            message="Your academic records will appear here once added. Click 'Add Academic Record' to get started."
            icon="📚"
            action={
              <Button variant="primary" onClick={handleOpenAddModal}>
                Add Your First Record
              </Button>
            }
          />
        )}
      </div>

      {/* Add / Edit Record Modal */}
      <Modal
        isOpen={showModal}
        title={editingRecordId ? 'Edit Academic Record' : 'Add New Academic Record'}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        actions={
          <div className="modal-actions">
            <Button
              variant="secondary"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSaveRecord}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : editingRecordId ? '💾 Update Record' : '➕ Save Record'}
            </Button>
          </div>
        }
      >
        <div className="modal-form">
          <div className="form-row">
            <Input
              label="Academic Year"
              name="academicYear"
              value={formData.academicYear}
              onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
              placeholder="e.g. 2025-2026"
              error={validationErrors.academicYear}
              required
            />
            <Input
              label="Class / Term Name"
              name="className"
              value={formData.className}
              onChange={(e) => setFormData({ ...formData, className: e.target.value, term: e.target.value })}
              placeholder="e.g. Class 10 Term 1"
              error={validationErrors.className}
              required
            />
          </div>

          <div className="form-row">
            <Input
              label="Overall Percentage (%)"
              name="percentage"
              type="number"
              value={formData.percentage}
              onChange={(e) => setFormData({ ...formData, percentage: e.target.value })}
              placeholder="e.g. 85"
              error={validationErrors.percentage}
              required
            />
            <Input
              label="Attendance (%)"
              name="attendance"
              type="number"
              value={formData.attendance}
              onChange={(e) => setFormData({ ...formData, attendance: e.target.value })}
              placeholder="e.g. 95"
            />
            <Input
              label="GPA (Optional)"
              name="gpa"
              type="number"
              step="0.1"
              value={formData.gpa}
              onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
              placeholder="e.g. 8.5"
            />
          </div>

          <div className="subjects-editor-section">
            <div className="section-title-row">
              <h4>Subjects & Marks</h4>
              <Button variant="secondary" className="btn-small" onClick={addSubjectRow}>
                ➕ Add Subject
              </Button>
            </div>
            {validationErrors.subjects && (
              <span className="error-text">{validationErrors.subjects}</span>
            )}

            <div className="subject-inputs-list">
              {formData.subjects.map((sub, idx) => (
                <div key={idx} className="subject-input-row">
                  <input
                    type="text"
                    placeholder="Subject Name (e.g. Mathematics)"
                    value={sub.name}
                    onChange={(e) => handleSubjectChange(idx, 'name', e.target.value)}
                    className="input sub-name-input"
                  />
                  <input
                    type="number"
                    placeholder="Marks (0-100)"
                    min="0"
                    max="100"
                    value={sub.marks}
                    onChange={(e) => handleSubjectChange(idx, 'marks', e.target.value)}
                    className="input sub-marks-input"
                  />
                  <select
                    value={sub.grade}
                    onChange={(e) => handleSubjectChange(idx, 'grade', e.target.value)}
                    className="input sub-grade-input"
                  >
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                    <option value="C+">C+</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                    <option value="F">F</option>
                  </select>
                  {formData.subjects.length > 1 && (
                    <button
                      type="button"
                      className="btn-icon-delete"
                      onClick={() => removeSubjectRow(idx)}
                      title="Remove Subject"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="remarks">Remarks / Teacher Notes</label>
            <textarea
              id="remarks"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              placeholder="Any notable feedback or performance summary..."
              className="input"
              rows="2"
            ></textarea>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AcademicRecords;
