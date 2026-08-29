import React from 'react';
import '../styles/ProgressCard.css';

const ProgressCard = ({ progress, profile }) => {
  if (!progress && !profile) return null;

  const overallProgress = progress?.overallProgress ?? profile?.performanceScore ?? 0;
  const academicScore = progress?.academicScore ?? profile?.performanceScore ?? 0;
  const attendanceScore = progress?.attendanceScore ?? profile?.attendancePercentage ?? 100;
  const skillScore = progress?.skillScore ?? 0;
  const careerScore = progress?.careerReadinessScore ?? 0;

  const completedGoals = progress?.completedGoals ?? 0;
  const totalGoals = progress?.totalGoals ?? 0;
  const completedActivities = progress?.completedActivities ?? 0;
  const totalActivities = progress?.totalActivities ?? 0;

  const lastUpdated = progress?.lastCalculatedAt || progress?.updatedAt || profile?.updatedAt;

  return (
    <div className="progress-card">
      <div className="progress-header">
        <div>
          <h3>Overall Performance</h3>
          <p className="progress-sub">Tracked across academics, attendance, skills, and goals</p>
        </div>
        <div className="overall-badge">
          <span className="overall-score">{overallProgress}%</span>
          <span className="overall-label">Overall</span>
        </div>
      </div>

      <div className="progress-body">
        {/* Overall Progress Bar */}
        <div className="progress-item main-progress">
          <div className="progress-label">
            <span>Overall Progress</span>
            <span className="progress-value">{overallProgress}%</span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill primary"
              style={{ width: `${Math.min(Math.max(overallProgress, 0), 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Breakdown Metric Bars */}
        <div className="progress-grid">
          <div className="progress-item">
            <div className="progress-label">
              <span>📚 Academic Score</span>
              <span className="progress-value">{academicScore}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill blue"
                style={{ width: `${Math.min(Math.max(academicScore, 0), 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="progress-item">
            <div className="progress-label">
              <span>📅 Attendance</span>
              <span className="progress-value">{attendanceScore}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill green"
                style={{ width: `${Math.min(Math.max(attendanceScore, 0), 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="progress-item">
            <div className="progress-label">
              <span>🎯 Skill Proficiency</span>
              <span className="progress-value">{skillScore}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill purple"
                style={{ width: `${Math.min(Math.max(skillScore, 0), 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="progress-item">
            <div className="progress-label">
              <span>🚀 Career Readiness</span>
              <span className="progress-value">{careerScore}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill amber"
                style={{ width: `${Math.min(Math.max(careerScore, 0), 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Goal & Activity Metrics */}
        <div className="progress-counters">
          <div className="counter-box">
            <span className="counter-number">{completedGoals} / {totalGoals}</span>
            <span className="counter-title">Goals Achieved</span>
          </div>
          <div className="counter-box">
            <span className="counter-number">{completedActivities} / {totalActivities}</span>
            <span className="counter-title">Activities Completed</span>
          </div>
          {profile?.riskLevel && (
            <div className="counter-box">
              <span className={`counter-number risk-${profile.riskLevel.toLowerCase()}`}>
                {profile.riskLevel}
              </span>
              <span className="counter-title">Risk Status</span>
            </div>
          )}
        </div>

        {lastUpdated && (
          <div className="progress-footer-info">
            <span>Last calculated: {new Date(lastUpdated).toLocaleDateString()}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressCard;
