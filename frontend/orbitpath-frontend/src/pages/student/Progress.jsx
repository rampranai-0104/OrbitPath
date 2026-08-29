import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import ProgressCard from '../../components/student/ProgressCard';
import * as studentService from '../../services/studentService';
import '../styles/Progress.css';

const Progress = () => {
  const { student } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await studentService.getStudentData();
        setProfile(data.profile || student);
        setProgress(data.progress || null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load progress data');
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [student]);

  if (loading) return <Loader message="Loading student progress metrics..." />;

  const overall = progress?.overallProgress ?? profile?.performanceScore ?? 0;
  const academic = progress?.academicScore ?? profile?.performanceScore ?? 0;
  const attendance = progress?.attendanceScore ?? profile?.attendancePercentage ?? 100;
  const skill = progress?.skillScore ?? 0;
  const career = progress?.careerReadinessScore ?? 0;

  return (
    <div className="progress-page">
      <div className="page-header">
        <div className="header-text">
          <h1>Student Progress & Performance</h1>
          <p>Comprehensive tracking of your academic growth, attendance, skill mastery, and readiness</p>
        </div>
      </div>

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError('')}
        />
      )}

      <div className="progress-container">
        {/* Main Progress Card */}
        <ProgressCard progress={progress} profile={profile || student} />

        {/* Detailed Performance Breakdown Grid */}
        <div className="performance-breakdown-section">
          <h2>📊 Performance Dimension Breakdown</h2>
          <div className="dimensions-grid">
            <div className="dimension-card">
              <div className="dimension-header">
                <span className="dimension-icon">📚</span>
                <div className="dimension-title">
                  <h3>Academic Score</h3>
                  <span className="dimension-desc">Coursework & Exam Results</span>
                </div>
              </div>
              <div className="dimension-score-display">
                <span className="dimension-score">{academic}%</span>
                <span className="dimension-target">Target: 80%+</span>
              </div>
              <div className="dimension-bar">
                <div className="bar-fill blue" style={{ width: `${Math.min(academic, 100)}%` }}></div>
              </div>
            </div>

            <div className="dimension-card">
              <div className="dimension-header">
                <span className="dimension-icon">📅</span>
                <div className="dimension-title">
                  <h3>Attendance Rate</h3>
                  <span className="dimension-desc">Classroom Attendance</span>
                </div>
              </div>
              <div className="dimension-score-display">
                <span className="dimension-score">{attendance}%</span>
                <span className="dimension-target">Minimum: 75%</span>
              </div>
              <div className="dimension-bar">
                <div className="bar-fill green" style={{ width: `${Math.min(attendance, 100)}%` }}></div>
              </div>
            </div>

            <div className="dimension-card">
              <div className="dimension-header">
                <span className="dimension-icon">🎯</span>
                <div className="dimension-title">
                  <h3>Skill Proficiency</h3>
                  <span className="dimension-desc">Competency Evaluation</span>
                </div>
              </div>
              <div className="dimension-score-display">
                <span className="dimension-score">{skill}%</span>
                <span className="dimension-target">Target: 70%+</span>
              </div>
              <div className="dimension-bar">
                <div className="bar-fill purple" style={{ width: `${Math.min(skill, 100)}%` }}></div>
              </div>
            </div>

            <div className="dimension-card">
              <div className="dimension-header">
                <span className="dimension-icon">🚀</span>
                <div className="dimension-title">
                  <h3>Career Readiness</h3>
                  <span className="dimension-desc">Pathway & Goals Milestones</span>
                </div>
              </div>
              <div className="dimension-score-display">
                <span className="dimension-score">{career}%</span>
                <span className="dimension-target">Target: 60%+</span>
              </div>
              <div className="dimension-bar">
                <div className="bar-fill amber" style={{ width: `${Math.min(career, 100)}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Attributes Overview */}
        {profile && (
          <div className="profile-stats-card">
            <h2>🎓 Student Enrollment & Center Info</h2>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Student Name</span>
                <span className="stat-content">{profile.firstName} {profile.lastName}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Roll Number</span>
                <span className="stat-content">{profile.rollNo || 'N/A'}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Class / Grade</span>
                <span className="stat-content">{profile.grade || 'N/A'} ({profile.section || 'A'})</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Programme</span>
                <span className="stat-content">{profile.programme || 'SETHU'}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Learning Center</span>
                <span className="stat-content">
                  {profile.learningCenter?.name || profile.learningCenter || 'N/A'}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Risk Category</span>
                <span className={`stat-content risk-${(profile.riskLevel || 'LOW').toLowerCase()}`}>
                  {profile.riskLevel || 'LOW'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Progress;
