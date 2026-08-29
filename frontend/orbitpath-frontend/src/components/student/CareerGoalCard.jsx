import React from 'react';
import '../styles/CareerGoalCard.css';
import Button from '../shared/Button';

const CareerGoalCard = ({ goal, onEdit = null, onDelete = null, isLoading = false }) => {
  if (!goal) return null;

  const goalTitle = goal.targetCareer || goal.title || 'Career Goal';
  const goalStatus = goal.status || 'PLANNING';

  const getStatusColor = (status) => {
    switch (String(status).toUpperCase()) {
      case 'ACHIEVED': return '#22c55e';
      case 'IN_PROGRESS': return '#3b82f6';
      case 'PLANNING': return '#f59e0b';
      case 'PAUSED': return '#6b7280';
      default: return '#8b5cf6';
    }
  };

  return (
    <div className="career-goal-card">
      <div className="goal-header">
        <div>
          <h3>{goalTitle}</h3>
          {goal.targetField && <span className="field-tag">{goal.targetField}</span>}
        </div>
        <span 
          className="status-badge"
          style={{ backgroundColor: getStatusColor(goalStatus) }}
        >
          {goalStatus.replace('_', ' ')}
        </span>
      </div>

      {goal.motivation && (
        <div className="goal-motivation">
          <strong>Motivation:</strong>
          <p>{goal.motivation}</p>
        </div>
      )}

      {goal.description && !goal.motivation && (
        <p className="goal-description">{goal.description}</p>
      )}

      <div className="goal-details-grid">
        {goal.targetDegree && (
          <div className="detail">
            <span className="label">Target Degree:</span>
            <span className="value">{goal.targetDegree}</span>
          </div>
        )}
        {goal.targetCollege && (
          <div className="detail">
            <span className="label">Target Institution:</span>
            <span className="value">{goal.targetCollege}</span>
          </div>
        )}
        {goal.graduationYear && (
          <div className="detail">
            <span className="label">Graduation Year:</span>
            <span className="value">{goal.graduationYear}</span>
          </div>
        )}
        {goal.targetRole && (
          <div className="detail">
            <span className="label">Target Role:</span>
            <span className="value">{goal.targetRole}</span>
          </div>
        )}
      </div>

      {goal.requiredSkills && goal.requiredSkills.length > 0 && (
        <div className="goal-skills-section">
          <h4>Required Skills:</h4>
          <div className="skills-badge-list">
            {goal.requiredSkills.map((sk, idx) => {
              const skName = typeof sk === 'object' ? sk.name : sk;
              return (
                <span key={idx} className="required-skill-badge">
                  {skName}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {(onEdit || onDelete) && (
        <div className="goal-actions">
          {onEdit && (
            <Button 
              variant="secondary" 
              onClick={() => onEdit(goal)}
              disabled={isLoading}
              className="btn-small"
            >
              ✏️ Edit
            </Button>
          )}
          {onDelete && (
            <Button 
              variant="danger" 
              onClick={() => onDelete(goal._id)}
              disabled={isLoading}
              className="btn-small"
            >
              🗑️ Delete
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default CareerGoalCard;
