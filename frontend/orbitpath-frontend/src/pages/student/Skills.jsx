import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import EmptyState from '../../components/shared/EmptyState';
import SkillCard from '../../components/student/SkillCard';
import Button from '../../components/shared/Button';
import Modal from '../../components/shared/Modal';
import Input from '../../components/shared/Input';
import * as studentService from '../../services/studentService';
import '../styles/Skills.css';

const LEVELS = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
  { value: 'EXPERT', label: 'Expert' }
];

const Skills = () => {
  const { student } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [skills, setSkills] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Add modal state
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [level, setLevel] = useState('INTERMEDIATE');
  const [score, setScore] = useState('75');
  const [evidence, setEvidence] = useState('');

  // Edit modal state
  const [editingSkill, setEditingSkill] = useState(null);
  const [editLevel, setEditLevel] = useState('INTERMEDIATE');
  const [editScore, setEditScore] = useState('75');
  const [editEvidence, setEditEvidence] = useState('');

  useEffect(() => {
    const fetchSkills = async () => {
      setLoading(true);
      setError('');
      try {
        const [mySkillsData, availableSkillsData] = await Promise.allSettled([
          studentService.getMySkills(),
          studentService.getAvailableSkills()
        ]);
        
        if (mySkillsData.status === 'fulfilled' && Array.isArray(mySkillsData.value)) {
          setSkills(mySkillsData.value);
        }
        if (availableSkillsData.status === 'fulfilled' && Array.isArray(availableSkillsData.value)) {
          setAvailableSkills(availableSkillsData.value);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load skills');
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSkills();
  }, [student]);

  // Prevent duplicate skills by filtering out already assigned ones
  const unassignedSkills = availableSkills.filter(available => {
    return !skills.some(mySkill => {
      const mySkillId = mySkill.skill?._id || mySkill.skill;
      return String(mySkillId) === String(available._id);
    });
  });

  const handleAddSkill = async () => {
    if (!selectedSkillId) {
      setError('Please select a skill to add');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await studentService.addMySkill({
        skillId: selectedSkillId,
        level,
        score: score ? Number(score) : 0,
        evidence: evidence.trim()
      });
      
      setSuccess('Skill added to your profile successfully!');
      setShowAddModal(false);
      setSelectedSkillId('');
      setLevel('INTERMEDIATE');
      setScore('75');
      setEvidence('');
      
      const updatedSkills = await studentService.getMySkills();
      setSkills(Array.isArray(updatedSkills) ? updatedSkills : []);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to add skill');
      console.error('Add skill error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditModal = (studentSkill) => {
    setEditingSkill(studentSkill);
    setEditLevel(studentSkill.level || 'INTERMEDIATE');
    setEditScore(studentSkill.score !== undefined ? String(studentSkill.score) : '75');
    setEditEvidence(studentSkill.evidence || '');
    setError('');
    setShowEditModal(true);
  };

  const handleUpdateSkill = async () => {
    if (!editingSkill) return;

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await studentService.updateMySkill(editingSkill._id, {
        level: editLevel,
        score: editScore ? Number(editScore) : 0,
        evidence: editEvidence.trim()
      });

      setSuccess('Skill updated successfully!');
      setShowEditModal(false);
      setEditingSkill(null);

      const updatedSkills = await studentService.getMySkills();
      setSkills(Array.isArray(updatedSkills) ? updatedSkills : []);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to update skill');
      console.error('Update skill error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (!confirm('Are you sure you want to remove this skill from your profile?')) return;

    setError('');
    setSuccess('');
    try {
      await studentService.removeMySkill(skillId);
      setSuccess('Skill removed successfully!');
      setSkills(prev => prev.filter(s => s._id !== skillId));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove skill');
      console.error('Delete skill error:', err);
    }
  };

  if (loading) return <Loader message="Loading skills..." />;

  return (
    <div className="skills-page">
      <div className="page-header">
        <div className="header-text">
          <h1>My Skills</h1>
          <p>Track, manage, and validate your technical, professional, and personal competencies</p>
        </div>
        <Button 
          variant="primary"
          onClick={() => {
            setError('');
            setShowAddModal(true);
          }}
        >
          ➕ Add Skill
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

      <div className="skills-container">
        {skills.length > 0 ? (
          <div className="skills-list">
            {skills.map(skill => (
              <SkillCard 
                key={skill._id}
                skill={skill}
                onUpdate={handleOpenEditModal}
                onDelete={handleDeleteSkill}
                isLoading={false}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Skills Added Yet"
            message="Start building your skill profile by adding competencies and proficiency scores."
            icon="🎯"
            action={
              <Button variant="primary" onClick={() => setShowAddModal(true)}>
                Add Your First Skill
              </Button>
            }
          />
        )}
      </div>

      {/* Add Skill Modal */}
      <Modal
        isOpen={showAddModal}
        title="Add Skill to Profile"
        onClose={() => {
          setShowAddModal(false);
          setSelectedSkillId('');
          setError('');
        }}
        actions={
          <div className="modal-actions">
            <Button
              variant="secondary"
              onClick={() => setShowAddModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAddSkill}
              disabled={isSubmitting || !selectedSkillId}
            >
              {isSubmitting ? 'Adding...' : '➕ Add Skill'}
            </Button>
          </div>
        }
      >
        <div className="modal-form">
          <div className="form-group">
            <label htmlFor="skill-select">Select Skill <span className="required">*</span></label>
            <select
              id="skill-select"
              value={selectedSkillId}
              onChange={(e) => setSelectedSkillId(e.target.value)}
              className="input"
            >
              <option value="">-- Choose a skill from repository --</option>
              {unassignedSkills.map(s => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.category || 'General'})
                </option>
              ))}
            </select>
            {unassignedSkills.length === 0 && (
              <span className="info-hint">All available skills from catalog are already on your profile.</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="level">Proficiency Level <span className="required">*</span></label>
              <select
                id="level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="input"
              >
                {LEVELS.map(lvl => (
                  <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
                ))}
              </select>
            </div>

            <Input
              label="Skill Score (0-100)"
              name="score"
              type="number"
              min="0"
              max="100"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="e.g. 80"
            />
          </div>

          <div className="form-group">
            <label htmlFor="evidence">Evidence / Projects / Certifications</label>
            <textarea
              id="evidence"
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              placeholder="Mention practical projects, assignments, or courses completed..."
              className="input"
              rows="3"
            ></textarea>
          </div>
        </div>
      </Modal>

      {/* Edit Skill Modal */}
      <Modal
        isOpen={showEditModal}
        title={`Update Skill: ${editingSkill?.skill?.name || editingSkill?.name || ''}`}
        onClose={() => {
          setShowEditModal(false);
          setEditingSkill(null);
          setError('');
        }}
        actions={
          <div className="modal-actions">
            <Button
              variant="secondary"
              onClick={() => setShowEditModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleUpdateSkill}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Updating...' : '💾 Save Changes'}
            </Button>
          </div>
        }
      >
        <div className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-level">Proficiency Level</label>
              <select
                id="edit-level"
                value={editLevel}
                onChange={(e) => setEditLevel(e.target.value)}
                className="input"
              >
                {LEVELS.map(lvl => (
                  <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
                ))}
              </select>
            </div>

            <Input
              label="Skill Score (0-100)"
              name="editScore"
              type="number"
              min="0"
              max="100"
              value={editScore}
              onChange={(e) => setEditScore(e.target.value)}
              placeholder="e.g. 85"
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-evidence">Evidence / Projects / Notes</label>
            <textarea
              id="edit-evidence"
              value={editEvidence}
              onChange={(e) => setEditEvidence(e.target.value)}
              placeholder="Update your evidence or achievements in this skill..."
              className="input"
              rows="3"
            ></textarea>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Skills;
