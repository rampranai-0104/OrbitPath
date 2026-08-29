import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import EmptyState from '../../components/shared/EmptyState';
import CareerGoalCard from '../../components/student/CareerGoalCard';
import Button from '../../components/shared/Button';
import Modal from '../../components/shared/Modal';
import Input from '../../components/shared/Input';
import * as studentService from '../../services/studentService';
import '../styles/CareerGoals.css';

const STATUS_OPTIONS = [
  { value: 'PLANNING', label: 'Planning' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'ACHIEVED', label: 'Achieved' },
  { value: 'PAUSED', label: 'Paused' }
];

const CareerGoals = () => {
  const { student } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [goals, setGoals] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    targetCareer: '',
    targetField: '',
    targetDegree: '',
    targetCollege: '',
    graduationYear: '',
    motivation: '',
    status: 'PLANNING',
    requiredSkills: []
  });

  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const fetchGoalsAndSkills = async () => {
      setLoading(true);
      setError('');
      try {
        const [goalsData, skillsData] = await Promise.allSettled([
          studentService.getMyCareerGoals(),
          studentService.getAvailableSkills()
        ]);

        if (goalsData.status === 'fulfilled' && Array.isArray(goalsData.value)) {
          setGoals(goalsData.value);
        }
        if (skillsData.status === 'fulfilled' && Array.isArray(skillsData.value)) {
          setAvailableSkills(skillsData.value);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load career goals');
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchGoalsAndSkills();
  }, [student]);

  const resetForm = () => {
    setFormData({
      targetCareer: '',
      targetField: '',
      targetDegree: '',
      targetCollege: '',
      graduationYear: '',
      motivation: '',
      status: 'PLANNING',
      requiredSkills: []
    });
    setEditingGoalId(null);
    setValidationErrors({});
    setError('');
  };

  const handleOpenAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEditModal = (goal) => {
    setEditingGoalId(goal._id);
    setFormData({
      targetCareer: goal.targetCareer || goal.title || '',
      targetField: goal.targetField || '',
      targetDegree: goal.targetDegree || '',
      targetCollege: goal.targetCollege || '',
      graduationYear: goal.graduationYear ? String(goal.graduationYear) : '',
      motivation: goal.motivation || goal.description || '',
      status: goal.status || 'PLANNING',
      requiredSkills: goal.requiredSkills
        ? goal.requiredSkills.map(s => (typeof s === 'object' ? s._id : s))
        : []
    });
    setValidationErrors({});
    setError('');
    setShowModal(true);
  };

  const toggleSkillSelection = (skillId) => {
    setFormData(prev => {
      const exists = prev.requiredSkills.includes(skillId);
      return {
        ...prev,
        requiredSkills: exists
          ? prev.requiredSkills.filter(id => id !== skillId)
          : [...prev.requiredSkills, skillId]
      };
    });
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.targetCareer.trim()) {
      errors.targetCareer = 'Target career title is required';
    }
    if (formData.graduationYear) {
      const yr = Number(formData.graduationYear);
      if (isNaN(yr) || yr < 2000 || yr > 2100) {
        errors.graduationYear = 'Graduation year must be between 2000 and 2100';
      }
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveGoal = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    const payload = {
      targetCareer: formData.targetCareer.trim(),
      targetField: formData.targetField.trim(),
      targetDegree: formData.targetDegree.trim(),
      targetCollege: formData.targetCollege.trim(),
      graduationYear: formData.graduationYear ? Number(formData.graduationYear) : undefined,
      motivation: formData.motivation.trim(),
      status: formData.status,
      requiredSkills: formData.requiredSkills
    };

    try {
      if (editingGoalId) {
        await studentService.updateCareerGoal(editingGoalId, payload);
        setSuccess('Career goal updated successfully!');
      } else {
        await studentService.createCareerGoal(payload);
        setSuccess('Career goal created successfully!');
      }

      setShowModal(false);
      resetForm();

      const updated = await studentService.getMyCareerGoals();
      setGoals(Array.isArray(updated) ? updated : []);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save career goal');
      console.error('Save goal error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    if (!confirm('Are you sure you want to delete this career goal?')) return;

    setError('');
    setSuccess('');
    try {
      await studentService.deleteCareerGoal(goalId);
      setSuccess('Career goal deleted successfully!');
      setGoals(prev => prev.filter(g => g._id !== goalId));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete goal');
      console.error('Delete goal error:', err);
    }
  };

  if (loading) return <Loader message="Loading career goals..." />;

  return (
    <div className="career-goals-page">
      <div className="page-header">
        <div className="header-text">
          <h1>Career Goals</h1>
          <p>Plan and track your pathway toward higher education, careers, and dream professions</p>
        </div>
        <Button 
          variant="primary"
          onClick={handleOpenAddModal}
        >
          ➕ Create Goal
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

      <div className="goals-container">
        {goals.length > 0 ? (
          <div className="goals-list">
            {goals.map(goal => (
              <CareerGoalCard 
                key={goal._id}
                goal={goal}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteGoal}
                isLoading={false}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Career Goals Yet"
            message="Set your aspirational career direction to align your learning, skills, and progress."
            icon="🚀"
            action={
              <Button variant="primary" onClick={handleOpenAddModal}>
                Create Your First Goal
              </Button>
            }
          />
        )}
      </div>

      {/* Add / Edit Goal Modal */}
      <Modal
        isOpen={showModal}
        title={editingGoalId ? 'Edit Career Goal' : 'Create Career Goal'}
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
              onClick={handleSaveGoal}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : editingGoalId ? '💾 Update Goal' : '🚀 Create Goal'}
            </Button>
          </div>
        }
      >
        <div className="modal-form">
          <Input
            label="Target Career / Profession"
            name="targetCareer"
            value={formData.targetCareer}
            onChange={(e) => setFormData({ ...formData, targetCareer: e.target.value })}
            placeholder="e.g. Software Engineer, Data Scientist, Civil Engineer"
            error={validationErrors.targetCareer}
            required
          />

          <div className="form-row">
            <Input
              label="Field / Industry"
              name="targetField"
              value={formData.targetField}
              onChange={(e) => setFormData({ ...formData, targetField: e.target.value })}
              placeholder="e.g. Information Technology, Healthcare"
            />
            <Input
              label="Target Degree"
              name="targetDegree"
              value={formData.targetDegree}
              onChange={(e) => setFormData({ ...formData, targetDegree: e.target.value })}
              placeholder="e.g. B.Tech Computer Science, MBBS"
            />
          </div>

          <div className="form-row">
            <Input
              label="Target College / University"
              name="targetCollege"
              value={formData.targetCollege}
              onChange={(e) => setFormData({ ...formData, targetCollege: e.target.value })}
              placeholder="e.g. IIT Madras, AIIMS"
            />
            <Input
              label="Target Graduation Year"
              name="graduationYear"
              type="number"
              min="2024"
              max="2040"
              value={formData.graduationYear}
              onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
              placeholder="e.g. 2028"
              error={validationErrors.graduationYear}
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Goal Status</label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="input"
            >
              {STATUS_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="motivation">Motivation & Action Plan</label>
            <textarea
              id="motivation"
              value={formData.motivation}
              onChange={(e) => setFormData({ ...formData, motivation: e.target.value })}
              placeholder="Why this career is important to you and steps to reach it..."
              className="input"
              rows="3"
            ></textarea>
          </div>

          {availableSkills.length > 0 && (
            <div className="form-group">
              <label>Select Required Skills for this Goal</label>
              <div className="skills-checklist">
                {availableSkills.map(sk => {
                  const isChecked = formData.requiredSkills.includes(sk._id);
                  return (
                    <label key={sk._id} className={`skill-chip ${isChecked ? 'selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSkillSelection(sk._id)}
                      />
                      <span>{sk.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default CareerGoals;
