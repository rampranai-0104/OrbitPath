import React, { useState } from 'react';
import Modal from '../common/Modal';
import interactionService from '../../services/interactionService';

export const InteractionForm = ({
  isOpen,
  onClose,
  onSuccess,
  initialStudentId = '',
  studentsList = []
}) => {
  const [student, setStudent] = useState(initialStudentId);
  const [type, setType] = useState('COUNSELLING');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 16));
  const [notes, setNotes] = useState('');
  const [outcome, setOutcome] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!student) {
      setErrorMsg('Please select a student.');
      return;
    }
    if (!notes.trim()) {
      setErrorMsg('Interaction notes are required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const tags = tagInput
        ? tagInput.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

      await interactionService.createInteraction({
        student,
        type,
        date: new Date(date).toISOString(),
        notes: notes.trim(),
        outcome: outcome.trim() || undefined,
        tags
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to record interaction.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Student Interaction"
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
            {isSubmitting ? 'Saving...' : 'Save Interaction'}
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

        {/* Student Select */}
        <div className="form-group">
          <label className="form-label" htmlFor="interaction-student">Student *</label>
          <select
            id="interaction-student"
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

        {/* Interaction Type & Date */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="interaction-type">Session Type *</label>
            <select
              id="interaction-type"
              className="form-select"
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
            >
              <option value="COUNSELLING">Counselling Session</option>
              <option value="ACADEMIC">Academic Mentoring</option>
              <option value="CAREER">Career Guidance</option>
              <option value="PERSONAL">Personal Well-being</option>
              <option value="FOLLOW_UP">Follow-up Check</option>
              <option value="OTHER">Other Discussion</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="interaction-date">Date & Time *</label>
            <input
              id="interaction-date"
              type="datetime-local"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Notes */}
        <div className="form-group">
          <label className="form-label" htmlFor="interaction-notes">Discussion Notes *</label>
          <textarea
            id="interaction-notes"
            className="form-textarea"
            placeholder="Detailed notes of what was discussed, student concerns, recommendations provided..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            required
          />
        </div>

        {/* Outcome */}
        <div className="form-group">
          <label className="form-label" htmlFor="interaction-outcome">Outcome / Next Steps</label>
          <input
            id="interaction-outcome"
            type="text"
            className="form-input"
            placeholder="E.g. Agreed to attend remedial classes, scheduled follow-up for next Tuesday"
            value={outcome}
            onChange={(e) => setOutcome(e.target.value)}
          />
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label" htmlFor="interaction-tags">Tags (comma separated)</label>
          <input
            id="interaction-tags"
            type="text"
            className="form-input"
            placeholder="attendance, math, scholarship, motivation"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
};

export default InteractionForm;
