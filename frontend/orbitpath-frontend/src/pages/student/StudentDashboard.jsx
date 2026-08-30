import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import AcademicCard from '../../components/student/AcademicCard';
import SkillCard from '../../components/student/SkillCard';
import CareerGoalCard from '../../components/student/CareerGoalCard';
import AchievementCard from '../../components/student/AchievementCard';
import ProgressCard from '../../components/student/ProgressCard';
import Chatbot from '../../components/shared/Chatbot';
import * as studentService from '../../services/studentService';
import {
  BookOpen,
  Target,
  Rocket,
  Award,
  ArrowRight,
  Activity,
  HeartHandshake,
  Bell
} from 'lucide-react';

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
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [student]);

  if (loading) return <Loader fullPage message="Loading student dashboard..." />;

  const displayName = profile?.firstName || student?.firstName || user?.email?.split('@')[0] || 'Student';
  const todayDateString = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });

  return (
    <div>
      {/* Header Banner */}
      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>{todayDateString}</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em', marginTop: '2px' }}>
            Welcome, {displayName} 👋
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {profile?.grade ? `Class ${profile.grade} - Section ${profile.section || 'A'}` : 'Your learning journey at a glance'}
            {profile?.learningCenter?.name && ` • ${profile.learningCenter.name}`}
          </p>
        </div>
        <div>
          <Link to="/student/profile" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            View Profile
          </Link>
        </div>
      </div>

      {error && <div style={{ marginBottom: '20px' }}><ErrorMessage message={error} onDismiss={() => setError('')} /></div>}

      {/* Top 4 KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card" onClick={() => navigate('/student/academic')} style={{ cursor: 'pointer' }}>
          <div className="kpi-top">
            <span className="kpi-label">Academic Records</span>
            <div className="kpi-icon-box kpi-icon-purple">
              <BookOpen size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{academics.length}</div>
            <div className="kpi-subtext">Logged academic entries</div>
          </div>
        </div>

        <div className="kpi-card" onClick={() => navigate('/student/skills')} style={{ cursor: 'pointer' }}>
          <div className="kpi-top">
            <span className="kpi-label">Skills Logged</span>
            <div className="kpi-icon-box kpi-icon-emerald">
              <Target size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{skills.length}</div>
            <div className="kpi-subtext">Acquired competencies</div>
          </div>
        </div>

        <div className="kpi-card" onClick={() => navigate('/student/career-goals')} style={{ cursor: 'pointer' }}>
          <div className="kpi-top">
            <span className="kpi-label">Career Goals</span>
            <div className="kpi-icon-box kpi-icon-amber">
              <Rocket size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{careerGoals.length}</div>
            <div className="kpi-subtext">Aspirations set</div>
          </div>
        </div>

        <div className="kpi-card" onClick={() => navigate('/student/achievements')} style={{ cursor: 'pointer' }}>
          <div className="kpi-top">
            <span className="kpi-label">Achievements</span>
            <div className="kpi-icon-box kpi-icon-rose">
              <Award size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{achievements.length}</div>
            <div className="kpi-subtext">Milestones reached</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Progress & Support Requests */}
      <div className="dashboard-main-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <Activity size={18} style={{ color: 'var(--primary)' }} />
              <div>
                <h3 className="card-title">Progress & Performance Overview</h3>
                <span className="card-subtitle">Analytics and insights</span>
              </div>
            </div>
            <Link to="/student/progress" className="btn btn-sm btn-outline" style={{ gap: '4px' }}>
              Detailed Analytics
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            <ProgressCard progress={progress} profile={profile || student} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <HeartHandshake size={18} style={{ color: 'var(--warning)' }} />
              <div>
                <h3 className="card-title">Support Requests</h3>
                <span className="card-subtitle">Active and past requests</span>
              </div>
            </div>
            <Link to="/student/support-requests" className="btn btn-sm btn-outline" style={{ gap: '4px' }}>
              View All
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            {supportRequests.length > 0 ? (
              <div className="timeline-list">
                {supportRequests.slice(0, 4).map((req) => (
                  <div key={req._id} className="timeline-item">
                    <div className="timeline-time-col" style={{ minWidth: '90px', color: 'var(--text-muted)' }}>
                      {new Date(req.createdAt).toLocaleDateString()}
                    </div>
                    <div className="timeline-content">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{req.subject || req.title || 'Support Request'}</span>
                        <span className={`badge badge-${req.status === 'OPEN' ? 'warning' : 'success'}`} style={{ fontSize: '0.68rem' }}>
                          {req.status || 'OPEN'}
                        </span>
                      </div>
                      <div className="timeline-desc">
                        Category: {req.category || 'General'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '24px 0', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No support requests created.</p>
                <Link to="/student/support-requests" className="btn btn-sm btn-primary" style={{ marginTop: '12px' }}>
                  Request Support
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Items */}
      <div className="dashboard-bottom-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <BookOpen size={18} style={{ color: 'var(--purple)' }} />
              <div>
                <h3 className="card-title">Recent Academic Records</h3>
              </div>
            </div>
            <Link to="/student/academic" className="btn btn-sm btn-outline">
              View All
            </Link>
          </div>
          <div className="card-body">
            {academics.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {academics.slice(0, 2).map(record => (
                  <AcademicCard key={record._id} record={record} />
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No academic records logged yet.</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <Bell size={18} style={{ color: 'var(--info)' }} />
              <div>
                <h3 className="card-title">Recent Notifications</h3>
              </div>
            </div>
            <Link to="/student/notifications" className="btn btn-sm btn-outline">
              View All
            </Link>
          </div>
          <div className="card-body">
            {notifications.length > 0 ? (
              <div className="timeline-list">
                {notifications.slice(0, 4).map(notif => (
                  <div key={notif._id} className="timeline-item">
                    <div className="timeline-content" style={{ paddingLeft: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{notif.type || notif.title || 'Notification'}</div>
                      <div className="timeline-desc">{notif.message}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {new Date(notif.createdAt || notif.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No recent notifications.</p>
            )}
          </div>
        </div>
      </div>

      <Chatbot />
    </div>
  );
};

export default StudentDashboard;
