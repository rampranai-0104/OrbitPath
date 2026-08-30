import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import CoordinatorLayout from '../layouts/CoordinatorLayout';
import StudentLayout from '../layouts/StudentLayout';
import { useAuth } from '../hooks/useAuth';

// Auth Pages
import CoordinatorLogin from '../pages/auth/CoordinatorLogin';
import SetPassword from '../pages/auth/SetPassword';

// Coordinator Pages
import CoordinatorDashboard from '../pages/coordinator/CoordinatorDashboard';
import Students from '../pages/coordinator/Students';
import StudentDetails from '../pages/coordinator/StudentDetails';
import Alerts from '../pages/coordinator/Alerts';
import FollowUps from '../pages/coordinator/FollowUps';
import SupportPlans from '../pages/coordinator/SupportPlans';
import Interactions from '../pages/coordinator/Interactions';
import ActionItems from '../pages/coordinator/ActionItems';
import Opportunities from '../pages/coordinator/Opportunities';
import Notifications from '../pages/coordinator/Notifications';
import StudentImport from '../pages/coordinator/StudentImport';
import Reports from '../pages/coordinator/Reports';

// Student Pages (created by teammate)
import StudentDashboard from '../pages/student/StudentDashboard';
import Profile from '../pages/student/Profile';
import AcademicRecords from '../pages/student/AcademicRecords';
import Skills from '../pages/student/Skills';
import CareerGoals from '../pages/student/CareerGoals';
import Achievements from '../pages/student/Achievements';
import Progress from '../pages/student/Progress';
import SupportRequests from '../pages/student/SupportRequests';
import StudentNotifications from '../pages/student/Notifications';

export const AppRoutes = () => {
  const { isAuthenticated, isCoordinator, isStudent } = useAuth();

  const getRootRedirect = () => {
    if (!isAuthenticated) return '/login';
    if (isCoordinator) return '/coordinator/dashboard';
    if (isStudent) return '/student/dashboard';
    return '/login';
  };

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<CoordinatorLogin />} />
      <Route path="/set-password" element={<SetPassword />} />

      {/* Root redirect */}
      <Route path="/" element={<Navigate to={getRootRedirect()} replace />} />

      {/* Protected Coordinator Portal */}
      <Route
        path="/coordinator"
        element={
          <ProtectedRoute allowedRole="coordinator">
            <CoordinatorLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/coordinator/dashboard" replace />} />
        <Route path="dashboard" element={<CoordinatorDashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="students/:id" element={<StudentDetails />} />
        <Route path="attention" element={<Alerts />} />
        <Route path="follow-ups" element={<FollowUps />} />
        <Route path="support-plans" element={<SupportPlans />} />
        <Route path="interactions" element={<Interactions />} />
        <Route path="action-items" element={<ActionItems />} />
        <Route path="opportunities" element={<Opportunities />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="import" element={<StudentImport />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      {/* Protected Student Portal */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRole="student">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="academic" element={<AcademicRecords />} />
        <Route path="academic-records" element={<AcademicRecords />} />
        <Route path="skills" element={<Skills />} />
        <Route path="career-goals" element={<CareerGoals />} />
        <Route path="achievements" element={<Achievements />} />
        <Route path="progress" element={<Progress />} />
        <Route path="support-requests" element={<SupportRequests />} />
        <Route path="notifications" element={<StudentNotifications />} />
      </Route>

      {/* 404 fallback */}
      <Route path="*" element={<Navigate to={getRootRedirect()} replace />} />
    </Routes>
  );
};

export default AppRoutes;
