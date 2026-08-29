import React, { useState, useEffect } from 'react';
import actionItemService from '../../services/actionItemService';
import coordinatorService from '../../services/coordinatorService';
import ActionItemCard from '../../components/coordinator/ActionItemCard';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { CheckSquare, Plus } from 'lucide-react';

export const ActionItems = () => {
  const [items, setItems] = useState([]);
  const [students, setStudents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New action modal state
  const [showModal, setShowModal] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await actionItemService.getActionItems();
      setItems(Array.isArray(data) ? data : []);

      try {
        const studentList = await coordinatorService.getStudents();
        setStudents(studentList || []);
      } catch {
        setStudents([]);
      }
    } catch (err) {
      console.error('Error loading action items:', err);
      setError(err.response?.data?.message || err.message || 'Unable to load action items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleToggleStatus = async (id, newStatus) => {
    try {
      await actionItemService.updateActionItem(id, {
        status: newStatus,
        completedDate: newStatus === 'COMPLETED' ? new Date().toISOString() : null
      });
      setItems((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status: newStatus } : item))
      );
    } catch (err) {
      console.error('Error updating task status:', err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!studentId) {
      setModalError('Please select a student.');
      return;
    }
    if (!title.trim()) {
      setModalError('Action title is required.');
      return;
    }

    setIsSubmitting(true);
    setModalError('');

    try {
      await actionItemService.createActionItem({
        student: studentId,
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        status: 'TODO'
      });

      setShowModal(false);
      setTitle('');
      setDescription('');
      fetchItems();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to create action task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = items.filter((item) => !statusFilter || item.status === statusFilter);

  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Coordinator Action Items & Tasks
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Action items generated from student attendance drops, pending interventions, and guidance tasks.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
          style={{ gap: '6px' }}
        >
          <Plus size={16} />
          New Action Task
        </button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['', 'TODO', 'IN_PROGRESS', 'COMPLETED'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
          >
            {st ? st.replace('_', ' ') : 'All Action Items'}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader message="Loading your action items..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchItems} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={CheckSquare}
            title="No action items found"
            description="You have no pending tasks in this category. Keep up the great work!"
            actionText="Create Action Task"
            onAction={() => setShowModal(true)}
          />
        </div>
      ) : (
        <div>
          {filtered.map((item) => (
            <ActionItemCard
              key={item._id}
              actionItem={item}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create Coordinator Action Task"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCreate}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create Action Task'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate}>
          {modalError && (
            <div className="error-banner" style={{ marginBottom: '16px' }}>
              <span>{modalError}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="action-student">Assigned Student *</label>
            <select
              id="action-student"
              className="form-select"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            >
              <option value="">-- Choose a student --</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.firstName} {s.lastName} ({s.rollNo})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="action-title">Action Task Title *</label>
            <input
              id="action-title"
              type="text"
              className="form-input"
              placeholder="E.g. Follow up with student regarding 3 consecutive absences"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="action-priority">Priority</label>
              <select
                id="action-priority"
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="action-duedate">Due Date</label>
              <input
                id="action-duedate"
                type="date"
                className="form-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="action-desc">Description / Instructions</label>
            <textarea
              id="action-desc"
              className="form-textarea"
              placeholder="Add specifics on what needs to be verified or discussed..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ActionItems;
