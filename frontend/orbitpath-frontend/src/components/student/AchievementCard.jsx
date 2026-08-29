import React from 'react';
import '../styles/AchievementCard.css';
import Button from '../shared/Button';

const AchievementCard = ({ achievement, onEdit = null, onDelete = null, isLoading = false }) => {
  if (!achievement) return null;

  const getCategoryColor = (cat) => {
    switch (String(cat).toUpperCase()) {
      case 'ACADEMIC': return '#3b82f6';
      case 'TECHNICAL': return '#8b5cf6';
      case 'CERTIFICATION': return '#10b981';
      case 'LEADERSHIP': return '#f59e0b';
      case 'COMPETITION': return '#ec4899';
      case 'SPORTS': return '#ef4444';
      case 'VOLUNTEERING': return '#14b8a6';
      default: return '#6b7280';
    }
  };

  const achievementDate = achievement.date || achievement.dateEarned || achievement.createdAt;

  return (
    <div className="achievement-card">
      <div className="achievement-header">
        <div>
          <h3>{achievement.title}</h3>
          {achievement.category && (
            <span 
              className="category-badge"
              style={{ backgroundColor: getCategoryColor(achievement.category) }}
            >
              {achievement.category}
            </span>
          )}
        </div>
        {achievementDate && (
          <span className="achievement-date">
            📅 {new Date(achievementDate).toLocaleDateString()}
          </span>
        )}
      </div>

      {achievement.description && (
        <p className="achievement-description">{achievement.description}</p>
      )}

      <div className="achievement-details">
        {(achievement.organization || achievement.issuer) && (
          <div className="detail">
            <span className="label">Organization / Issuer:</span>
            <span className="value">{achievement.organization || achievement.issuer}</span>
          </div>
        )}
        {achievement.certificateUrl && (
          <div className="detail certificate-link">
            <a href={achievement.certificateUrl} target="_blank" rel="noopener noreferrer">
              🔗 View Certificate
            </a>
          </div>
        )}
      </div>

      {(onEdit || onDelete) && (
        <div className="achievement-actions">
          {onEdit && (
            <Button 
              variant="secondary" 
              onClick={() => onEdit(achievement)}
              disabled={isLoading}
              className="btn-small"
            >
              ✏️ Edit
            </Button>
          )}
          {onDelete && (
            <Button 
              variant="danger" 
              onClick={() => onDelete(achievement._id)}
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

export default AchievementCard;
