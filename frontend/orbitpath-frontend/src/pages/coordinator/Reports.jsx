import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import coordinatorService from '../../services/coordinatorService';
import performanceService from '../../services/performanceService';
import dashboardService from '../../services/dashboardService';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import { BarChart3, Printer, Users, Award, CalendarCheck, ShieldAlert } from 'lucide-react';

export const Reports = () => {
  const { coordinator } = useAuth();
  const [stats, setStats] = useState(null);
  const [centerOverview, setCenterOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReportData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch dashboard stats
      const dStats = await dashboardService.getStats();
      setStats(dStats);

      // 2. Fetch coordinator students
      const studList = await coordinatorService.getStudents();
      setStudents(studList || []);

      // 3. Fetch center overview if center ID is available
      const centerId = coordinator?.learningCenter?._id || coordinator?.learningCenter;
      if (centerId) {
        try {
          const cData = await performanceService.getCenterOverview(centerId);
          setCenterOverview(cData);
        } catch (e) {
          console.warn('Center overview fetch skipped:', e);
        }
      }
    } catch (err) {
      console.error('Error generating reports:', err);
      setError(err.response?.data?.message || err.message || 'Unable to compile coordinator report data');
    } finally {
      setLoading(false);
    }
  }, [coordinator]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <Loader fullPage message="Compiling cohort performance & risk analytics..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchReportData} />;
  }

  const centerName = coordinator?.learningCenter?.name || 'OrbitPath Learning Center';
  const totalStudents = students.length || stats?.totalStudents || 0;

  const avgAttendance = centerOverview?.averageAttendance ??
    (students.length ? Math.round(students.reduce((acc, s) => acc + (s.attendancePercentage || 0), 0) / students.length) : 0);

  const avgPerf = centerOverview?.averagePerformance ??
    (students.length ? Math.round(students.reduce((acc, s) => acc + (s.performanceScore || 0), 0) / students.length) : 0);

  const riskDist = stats?.riskDistribution || { critical: 0, high: 0, medium: 0, low: 0 };

  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Coordinator Performance Reports
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Comprehensive analytics on center attendance health, risk distribution, and support initiatives.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePrint}
          style={{ gap: '6px' }}
        >
          <Printer size={16} />
          Print / Export Report
        </button>
      </div>

      {/* Aggregate KPI Overview */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Student Cohort</span>
            <div className="kpi-icon-box kpi-icon-purple">
              <Users size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{totalStudents}</div>
            <div className="kpi-subtext">{centerName}</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Average Attendance</span>
            <div className="kpi-icon-box kpi-icon-emerald">
              <CalendarCheck size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: avgAttendance < 75 ? 'var(--danger)' : 'inherit' }}>
              {avgAttendance}%
            </div>
            <div className="kpi-subtext">Cohort average rate</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Average Academic Score</span>
            <div className="kpi-icon-box kpi-icon-purple">
              <Award size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{avgPerf}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/100</span></div>
            <div className="kpi-subtext">Overall benchmark score</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">High / Critical Alerts</span>
            <div className="kpi-icon-box kpi-icon-rose">
              <ShieldAlert size={20} />
            </div>
          </div>
          <div>
            <div className="kpi-value" style={{ color: (riskDist.critical + riskDist.high) > 0 ? 'var(--danger-text)' : 'inherit' }}>
              {(riskDist.critical || 0) + (riskDist.high || 0)}
            </div>
            <div className="kpi-subtext">Students requiring intervention</div>
          </div>
        </div>
      </div>

      {/* Cohort Risk Breakdown Table */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <h3 className="card-title">Risk Level Stratification</h3>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Student Count</th>
                  <th>Proportion</th>
                  <th>Intervention Strategy</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><span className="badge badge-critical">Critical Risk</span></td>
                  <td style={{ fontWeight: 700 }}>{riskDist.critical || 0}</td>
                  <td>{totalStudents ? Math.round(((riskDist.critical || 0) / totalStudents) * 100) : 0}%</td>
                  <td style={{ fontSize: '0.84rem' }}>Mandatory guardian counseling & attendance contract</td>
                </tr>
                <tr>
                  <td><span className="badge badge-high">High Risk</span></td>
                  <td style={{ fontWeight: 700 }}>{riskDist.high || 0}</td>
                  <td>{totalStudents ? Math.round(((riskDist.high || 0) / totalStudents) * 100) : 0}%</td>
                  <td style={{ fontSize: '0.84rem' }}>Targeted academic remediation & scheduled weekly check-in</td>
                </tr>
                <tr>
                  <td><span className="badge badge-medium">Medium Risk</span></td>
                  <td style={{ fontWeight: 700 }}>{riskDist.medium || 0}</td>
                  <td>{totalStudents ? Math.round(((riskDist.medium || 0) / totalStudents) * 100) : 0}%</td>
                  <td style={{ fontSize: '0.84rem' }}>Bi-weekly mentoring check-in & progress monitoring</td>
                </tr>
                <tr>
                  <td><span className="badge badge-low">Low / On Track</span></td>
                  <td style={{ fontWeight: 700 }}>{riskDist.low || 0}</td>
                  <td>{totalStudents ? Math.round(((riskDist.low || 0) / totalStudents) * 100) : 0}%</td>
                  <td style={{ fontSize: '0.84rem' }}>Standard curriculum progression & skill workshops</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
