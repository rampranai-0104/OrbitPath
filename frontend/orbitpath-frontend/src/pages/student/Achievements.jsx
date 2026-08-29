import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import EmptyState from '../../components/shared/EmptyState';
import AchievementCard from '../../components/student/AchievementCard';
import Button from '../../components/shared/Button';
import Modal from '../../components/shared/Modal';
import Input from '../../components/shared/Input';
import * as studentService from '../../services/studentService';
import '../styles/Achievements.css';

const CATEGORIES = [
  { value: 'ACADEMIC', label: 'Academic' },
  { value: 'TECHNICAL', label: 'Technical' },
  { value: 'CERTIFICATION', label: 'Certification' },
  { value: 'LEADERSHIP', label: 'Leadership' },
  { value: 'COMPETITION', label: 'Competition' },
  { value: 'SPORTS', label: 'Sports' },
  { value: 'VOLUNTEERING', label: 'Volunteering' },
  { value: 'OTHER', label: 'Other' }
];

const Achievements = () => {
  const { student } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [achievements, setAchievements] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [editingAchievementId, setEditingAchievementId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'CERTIFICATION',
    organization: '',
    date: '',
    certificateUrl: ''
  });

  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const fetchAchievements = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await studentService.getMyAchievements();
        setAchievements(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load achievements');
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, [student]);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'CERTIFICATION',
      organization: '',
      date: '',
      certificateUrl: ''
    });
    setEditingAchievementId(null);
    setValidationErrors({});
    setError('');
  };

  const handleOpenAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEditModal = (ach) => {
    setEditingAchievementId(ach._id);
    setFormData({
      title: ach.title || '',
      description: ach.description || '',
      category: ach.category || 'CERTIFICATION',
      organization: ach.organization || ach.issuer || '',
      date: ach.date ? String(ach.date).split('T')[0] : (ach.dateEarned ? String(ach.dateEarned).split('T')[0] : ''),
      certificateUrl: ach.certificateUrl || ''
    });
    setValidationErrors({});
    setError('');
    setShowModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = 'Title is required';
    if (!formData.category) errors.category = 'Category is required';
    if (formData.certificateUrl && !formData.certificateUrl.startsWith('http://') && !formData.certificateUrl.startsWith('https://')) {
      errors.certificateUrl = 'Certificate URL must start with http:// or https://';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveAchievement = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      organization: formData.organization.trim(),
      date: formData.date ? new Date(formData.date).toISOString() : undefined,
      certificateUrl: formData.certificateUrl.trim() || undefined
    };

    try {
      if (editingAchievementId) {
        await studentService.updateAchievement(editingAchievementId, payload);
        setSuccess('Achievement updated successfully!');
      } else {
        await studentService.createAchievement(payload);
        setSuccess('Achievement added successfully!');
      }

      setShowModal(false);
      resetForm();

      const updated = await studentService.getMyAchievements();
      setAchievements(Array.isArray(updated) ? updated : []);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save achievement');
      console.error('Save achievement error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAchievement = async (achievementId) => {
    if (!confirm('Are you sure you want to delete this achievement?')) return;

    setError('');
    setSuccess('');
    try {
      await studentService.deleteAchievement(achievementId);
      setSuccess('Achievement deleted successfully!');
      setAchievements(prev => prev.filter(a => a._id !== achievementId));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete achievement');
      console.error('Delete achievement error:', err);
    }
  };

  if (loading) return <Loader message="Loading achievements..." />;

  return (
    <div className="achievements-page">
      <div className="page-header">
        <div className="header-text">
          <h1>Achievements & Awards</h1>
          <p>Celebrate and document your milestones, certifications, and contest victories</p>
        </div>
        <Button 
          variant="primary"
          onClick={handleOpenAddModal}
        >
          ➕ Add Achievement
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

      <div className="achievements-container">
        {achievements.length > 0 ? (
          <div className="achievements-list">
            {achievements.map(achievement => (
              <AchievementCard 
                key={achievement._id}
                achievement={achievement}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteAchievement}
                isLoading={false}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Achievements Yet"
            message="Document your accomplishments, certificates, competitions, and awards here."
            icon="🏆"
            action={
              <Button variant="primary" onClick={handleOpenAddModal}>
                Add Your First Achievement
              </Button>
            }
          />
        )}
      </div>

      {/* Add / Edit Achievement Modal */}
      <Modal
        isOpen={showModal}
        title={editingAchievementId ? 'Edit Achievement' : 'Add New Achievement'}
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
              onClick={handleSaveAchievement}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : editingAchievementId ? '💾 Update Achievement' : '🏆 Save Achievement'}
            </Button>
          </div>
        }
      >
        <div className="modal-form">
          <Input
            label="Achievement Title"
            name="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. 1st Place - State Science Hackathon"
            error={validationErrors.title}
            required
          />

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category <span className="required">*</span></label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            <Input
              label="Issuing Organization / Host"
              name="organization"
              value={formData.organization}
              onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
              placeholder="e.g. AWS, IEEE, National Science Talent"
            />
          </div>

          <div className="form-row">
            <Input
              label="Date of Achievement"
              name="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
            <Input
              label="Certificate / Credential URL"
              name="certificateUrl"
              type="url"
              value={formData.certificateUrl}
              onChange={(e) => setFormData({ ...formData, certificateUrl: e.target.value })}
              placeholder="https://example.com/certificate"
              error={validationErrors.certificateUrl}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description & Details</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what you accomplished and the recognition earned..."
              className="input"
              rows="3"
            ></textarea>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Achievements;
