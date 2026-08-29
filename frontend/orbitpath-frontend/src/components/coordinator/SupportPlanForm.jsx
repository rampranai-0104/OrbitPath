import React, { useState } from 'react';
import Modal from '../common/Modal';
import supportPlanService from '../../services/supportPlanService';
import { Plus, Trash2 } from 'lucide-react';

export const SupportPlanForm = ({
  isOpen,
  onClose,
  onSuccess,
  initialStudentId = '',
  studentsList = []
}) => {
  const [student, setStudent] = useState(initialStudentId);
  const [objective, setObjective] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [actions, setActions] = useState([
    { title: '', dueDate: '', completed: false }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAddAction = () => {
    setActions([...actions, { title: '', dueDate: '', completed: false }]);
  };

  const handleRemoveAction = (index) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const handleActionChange = (index, field, value) => {
    const updated = [...actions];
    updated[index][field] = value;
    setActions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!student) {
      setErrorMsg('Please select a student.');
      return;
    }
    if (!objective.trim()) {
      setErrorMsg('Support objective is required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const validActions = actions
        .filter((a) => a.title.trim())
        .map((a) => ({
          title: a.title.trim(),
          dueDate: a.dueDate ? new Date(a.dueDate).toISOString() : undefined,
          completed: false
        }));

      await supportPlanService.createSupportPlan({
        student,
        objective: objective.trim(),
        description: description.trim(),
        priority,
        status: 'IN_PROGRESS',
        targetDate: targetDate ? new Date(targetDate).toISOString() : undefined,
        actions: validActions
      });

      onSuccess?.();
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to create support plan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Student Support Plan"
      maxWidth="640px"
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
            {isSubmitting ? 'Creating Plan...' : 'Create Support Plan'}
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
          <label className="form-label" htmlFor="plan-student">Student *</label>
          <select
            id="plan-student"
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

        {/* Objective */}
        <div className="form-group">
          <label className="form-label" htmlFor="plan-objective">Support Plan Objective *</label>
          <input
            id="plan-objective"
            type="text"
            className="form-input"
            placeholder="E.g. Improve Math test score to 75%+ and recover 10% attendance"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {/* Priority */}
          <div className="form-group">
            <label className="form-label" htmlFor="plan-priority">Priority</label>
            <select
              id="plan-priority"
              className="form-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

          {/* Target Date */}
          <div className="form-group">
            <label className="form-label" htmlFor="plan-target-date">Target Completion Date</label>
            <input
              id="plan-target-date"
              type="date"
              className="form-input"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label" htmlFor="plan-desc">Description & Background</label>
          <textarea
            id="plan-desc"
            className="form-textarea"
            placeholder="Context, root cause of academic/attendance drop, assigned mentors..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
          />
        </div>

        {/* Action Items List */}
        <div style={{ marginTop: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <label className="form-label" style={{ margin: 0 }}>Action Items / Milestones</label>
            <button
              type="button"
              onClick={handleAddAction}
              className="btn btn-sm btn-outline-primary"
              style={{ gap: '4px' }}
            >
              <Plus size={14} />
              Add Action
            </button>
          </div>

          {actions.map((action, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                marginBottom: '8px'
              }}
            >
              <input
                type="text"
                className="form-input"
                placeholder={`Action #${idx + 1} (e.g. Enroll in weekend tutoring)`}
                value={action.title}
                onChange={(e) => handleActionChange(idx, 'title', e.target.value)}
                style={{ flex: 2 }}
              />
              <input
                type="date"
                className="form-input"
                value={action.dueDate}
                onChange={(e) => handleActionChange(idx, 'dueDate', e.target.value)}
                style={{ flex: 1 }}
                title="Due Date"
              />
              {actions.length > 1 && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => handleRemoveAction(idx)}
                  title="Remove Action"
                  style={{ width: '36px', height: '36px', flexShrink: 0, color: 'var(--danger)' }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      </form>
    </Modal>
  );
};

export default SupportPlanForm;
