import React, { useState } from 'react';
import Modal from '../common/Modal';
import followUpService from '../../services/followUpService';

export const FollowUpForm = ({
  isOpen,
  onClose,
  onSuccess,
  initialStudentId = '',
  studentsList = []
}) => {
  const [student, setStudent] = useState(initialStudentId);
  const [scheduledDate, setScheduledDate] = useState(() => {
    // Default to tomorrow 10:00 AM
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    return tomorrow.toISOString().slice(0, 16);
  });
  const [priority, setPriority] = useState('medium');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!student) {
      setErrorMsg('Please select a student.');
      return;
    }
    if (!scheduledDate) {
      setErrorMsg('Please choose a date and time.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      await followUpService.createFollowUp({
        student,
        scheduledDate: new Date(scheduledDate).toISOString(),
        priority,
        notes,
        status: 'PENDING'
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to schedule follow-up.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Student Follow-up"
      footer={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Scheduling...' : 'Schedule Follow-up'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        {errorMsg && (
          <div className="error-banner" style={{ marginBottom: '16px' }}>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Student Select if not pre-selected */}
        <div className="form-group">
          <label className="form-label" htmlFor="followup-student">Assigned Student *</label>
          <select
            id="followup-student"
            className="form-select"
            value={student}
            onChange={(e) => setStudent(e.target.value)}
            required
            disabled={Boolean(initialStudentId)}
          >
            <option value="">-- Choose a student --</option>
            {studentsList.map((s) => (
              <option key={s._id} value={s._id}>
                {s.firstName} {s.lastName} ({s.rollNo})
              </option>
            ))}
          </select>
        </div>

        {/* Scheduled Date & Time */}
        <div className="form-group">
          <label className="form-label" htmlFor="followup-date">Scheduled Date & Time *</label>
          <input
            id="followup-date"
            type="datetime-local"
            className="form-input"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            required
          />
        </div>

        {/* Priority */}
        <div className="form-group">
          <label className="form-label" htmlFor="followup-priority">Priority</label>
          <select
            id="followup-priority"
            className="form-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        {/* Purpose / Notes */}
        <div className="form-group">
          <label className="form-label" htmlFor="followup-notes">Purpose / Meeting Notes</label>
          <textarea
            id="followup-notes"
            className="form-textarea"
            placeholder="E.g. Check progress on academic support plan, review recent attendance slump..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>
      </form>
    </Modal>
  );
};

export default FollowUpForm;
