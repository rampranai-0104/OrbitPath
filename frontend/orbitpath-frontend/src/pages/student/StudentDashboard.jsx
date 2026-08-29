import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import AcademicCard from '../../components/student/AcademicCard';
import SkillCard from '../../components/student/SkillCard';
import CareerGoalCard from '../../components/student/CareerGoalCard';
import AchievementCard from '../../components/student/AchievementCard';
import ProgressCard from '../../components/student/ProgressCard';
import Button from '../../components/shared/Button';
import * as studentService from '../../services/studentService';
import '../styles/StudentDashboard.css';

const StudentDashboard = () => {
  const { student, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState(null);
  const [academics, setAcademics] = useState([]);
  const [skills, setSkills] = useState([]);
  const [careerGoals, setCareerGoals] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [supportRequests, setSupportRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');
      try {
        const results = await Promise.allSettled([
          studentService.getStudentData(),
          studentService.getAcademicRecords(),
          studentService.getMySkills(),
          studentService.getMyCareerGoals(),
          studentService.getMyAchievements(),
          studentService.getSupportRequests(),
          studentService.getNotifications()
        ]);

        const [dataRes, acadRes, skillsRes, goalsRes, achRes, reqsRes, notifsRes] = results;

        if (dataRes.status === 'fulfilled' && dataRes.value) {
          setProfile(dataRes.value.profile || student);
          setProgress(dataRes.value.progress || null);
        } else {
          setProfile(student);
        }

        if (acadRes.status === 'fulfilled' && Array.isArray(acadRes.value)) {
          setAcademics(acadRes.value);
        }

        if (skillsRes.status === 'fulfilled' && Array.isArray(skillsRes.value)) {
          setSkills(skillsRes.value);
        }

        if (goalsRes.status === 'fulfilled' && Array.isArray(goalsRes.value)) {
          setCareerGoals(goalsRes.value);
        }

        if (achRes.status === 'fulfilled' && Array.isArray(achRes.value)) {
          setAchievements(achRes.value);
        }

        if (reqsRes.status === 'fulfilled' && Array.isArray(reqsRes.value)) {
          setSupportRequests(reqsRes.value);
        }

        if (notifsRes.status === 'fulfilled' && Array.isArray(notifsRes.value)) {
          setNotifications(notifsRes.value);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data');
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [student]);

  if (loading) return <Loader message="Loading student dashboard..." />;

  const displayName = profile?.firstName || student?.firstName || user?.email?.split('@')[0] || 'Student';

  return (
    <div className="student-dashboard">
      <div className="dashboard-header">
        <div className="header-text">
          <h1>Welcome, {displayName}! 👋</h1>
          <p className="header-subtitle">
            {profile?.grade ? `Class ${profile.grade} - Section ${profile.section || 'A'}` : 'Your learning journey at a glance'}
            {profile?.learningCenter?.name && ` • ${profile.learningCenter.name}`}
          </p>
        </div>
        <div className="header-actions">
          <Button variant="primary" onClick={() => navigate('/student/profile')}>
            👤 View Profile
          </Button>
        </div>
      </div>

      {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

      <div className="dashboard-grid">
        {/* Quick Stats Banner */}
        <div className="stats-section">
          <div className="stat-card" onClick={() => navigate('/student/academic')} style={{ cursor: 'pointer' }}>
            <span className="stat-icon">📚</span>
            <div className="stat-info">
              <span className="stat-value">{academics.length}</span>
              <span className="stat-label">Academic Records</span>
            </div>
          </div>

          <div className="stat-card" onClick={() => navigate('/student/skills')} style={{ cursor: 'pointer' }}>
            <span className="stat-icon">🎯</span>
            <div className="stat-info">
              <span className="stat-value">{skills.length}</span>
              <span className="stat-label">Skills Logged</span>
            </div>
          </div>

          <div className="stat-card" onClick={() => navigate('/student/career-goals')} style={{ cursor: 'pointer' }}>
            <span className="stat-icon">🚀</span>
            <div className="stat-info">
              <span className="stat-value">{careerGoals.length}</span>
              <span className="stat-label">Career Goals</span>
            </div>
          </div>

          <div className="stat-card" onClick={() => navigate('/student/achievements')} style={{ cursor: 'pointer' }}>
            <span className="stat-icon">🏆</span>
            <div className="stat-info">
              <span className="stat-value">{achievements.length}</span>
              <span className="stat-label">Achievements</span>
            </div>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="dashboard-section full-width">
          <div className="section-header">
            <h2>📈 Progress & Performance Overview</h2>
            <Button variant="secondary" className="btn-small" onClick={() => navigate('/student/progress')}>
              Detailed Analytics →
            </Button>
          </div>
          <ProgressCard progress={progress} profile={profile || student} />
        </div>

        {/* Academic Records */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>📚 Recent Academic Records</h2>
            <Button variant="secondary" className="btn-small" onClick={() => navigate('/student/academic')}>
              View All ({academics.length})
            </Button>
          </div>
          {academics.length > 0 ? (
            <div className="items-list">
              {academics.slice(0, 2).map(record => (
                <AcademicCard key={record._id} record={record} />
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <p>No academic records logged yet.</p>
              <Button variant="primary" className="btn-small" onClick={() => navigate('/student/academic')}>
                Add Academic Record
              </Button>
            </div>
          )}
        </div>

        {/* Skills */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>🎯 Skills & Competencies</h2>
            <Button variant="secondary" className="btn-small" onClick={() => navigate('/student/skills')}>
              View All ({skills.length})
            </Button>
          </div>
          {skills.length > 0 ? (
            <div className="items-list">
              {skills.slice(0, 2).map(skill => (
                <SkillCard key={skill._id} skill={skill} isLoading={false} />
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <p>No skills added yet.</p>
              <Button variant="primary" className="btn-small" onClick={() => navigate('/student/skills')}>
                Add Skills
              </Button>
            </div>
          )}
        </div>

        {/* Career Goals */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>🚀 Career Goals</h2>
            <Button variant="secondary" className="btn-small" onClick={() => navigate('/student/career-goals')}>
              View All ({careerGoals.length})
            </Button>
          </div>
          {careerGoals.length > 0 ? (
            <div className="items-list">
              {careerGoals.slice(0, 2).map(goal => (
                <CareerGoalCard key={goal._id} goal={goal} isLoading={false} />
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <p>No career goals set yet.</p>
              <Button variant="primary" className="btn-small" onClick={() => navigate('/student/career-goals')}>
                Set Career Goal
              </Button>
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>🏆 Achievements</h2>
            <Button variant="secondary" className="btn-small" onClick={() => navigate('/student/achievements')}>
              View All ({achievements.length})
            </Button>
          </div>
          {achievements.length > 0 ? (
            <div className="items-list">
              {achievements.slice(0, 2).map(achievement => (
                <AchievementCard key={achievement._id} achievement={achievement} isLoading={false} />
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <p>No achievements logged yet.</p>
              <Button variant="primary" className="btn-small" onClick={() => navigate('/student/achievements')}>
                Add Achievement
              </Button>
            </div>
          )}
        </div>

        {/* Support Requests */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>🤝 Support Requests</h2>
            <Button variant="secondary" className="btn-small" onClick={() => navigate('/student/support-requests')}>
              View All ({supportRequests.length})
            </Button>
          </div>
          {supportRequests.length > 0 ? (
            <div className="requests-list">
              {supportRequests.slice(0, 3).map(req => (
                <div key={req._id} className="request-item">
                  <div className="request-info">
                    <div className="request-title">{req.subject || req.title || 'Support Request'}</div>
                    <span className="request-category">{req.category || 'General'}</span>
                  </div>
                  <div className="request-meta">
                    <span className={`status-badge status-${(req.status || 'OPEN').toLowerCase()}`}>
                      {req.status || 'OPEN'}
                    </span>
                    <span className="date">{new Date(req.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <p>No support requests created.</p>
              <Button variant="primary" className="btn-small" onClick={() => navigate('/student/support-requests')}>
                Request Support
              </Button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2>🔔 Notifications</h2>
            <Button variant="secondary" className="btn-small" onClick={() => navigate('/student/notifications')}>
              View All ({notifications.length})
            </Button>
          </div>
          {notifications.length > 0 ? (
            <div className="notifications-list">
              {notifications.slice(0, 3).map(notif => (
                <div key={notif._id} className="notification-item">
                  <div className="notif-content">
                    <div className="notif-title">{notif.type || notif.title || 'Notification'}</div>
                    <div className="notif-msg">{notif.message}</div>
                  </div>
                  <div className="notif-time">
                    {new Date(notif.createdAt || notif.date).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <p>No recent notifications.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
