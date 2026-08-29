import React from 'react';
import '../styles/SkillCard.css';
import Button from '../shared/Button';

const SkillCard = ({ skill, onUpdate = null, onDelete = null, isLoading = false }) => {
  if (!skill) return null;

  const skillLevel = skill.level || skill.proficiencyLevel || 'BEGINNER';
  const skillName = skill.skill?.name || skill.name || 'Unnamed Skill';
  const skillCategory = skill.skill?.category || skill.category || '';
  const skillDesc = skill.skill?.description || skill.description || '';

  const getLevelColor = (lvl) => {
    switch (String(lvl).toUpperCase()) {
      case 'EXPERT': return '#22c55e';
      case 'ADVANCED': return '#3b82f6';
      case 'INTERMEDIATE': return '#f59e0b';
      case 'BEGINNER': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="skill-card">
      <div className="skill-header">
        <div>
          <h3>{skillName}</h3>
          {skillCategory && <span className="skill-category">{skillCategory}</span>}
        </div>
        <span 
          className="proficiency-badge"
          style={{ backgroundColor: getLevelColor(skillLevel) }}
        >
          {skillLevel}
        </span>
      </div>

      {skillDesc && (
        <p className="skill-description">{skillDesc}</p>
      )}

      {skill.score !== undefined && skill.score !== null && skill.score > 0 && (
        <div className="skill-score-row">
          <div className="score-label">
            <span>Score:</span>
            <strong>{skill.score}/100</strong>
          </div>
          <div className="score-bar">
            <div className="score-fill" style={{ width: `${Math.min(skill.score, 100)}%` }}></div>
          </div>
        </div>
      )}

      {skill.evidence && (
        <div className="skill-evidence">
          <strong>Evidence / Note:</strong>
          <p>{skill.evidence}</p>
        </div>
      )}

      {(onUpdate || onDelete) && (
        <div className="skill-actions">
          {onUpdate && (
            <Button 
              variant="secondary" 
              onClick={() => onUpdate(skill)}
              disabled={isLoading}
              className="btn-small"
            >
              ✏️ Update
            </Button>
          )}
          {onDelete && (
            <Button 
              variant="danger" 
              onClick={() => onDelete(skill._id)}
              disabled={isLoading}
              className="btn-small"
            >
              🗑️ Remove
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default SkillCard;
