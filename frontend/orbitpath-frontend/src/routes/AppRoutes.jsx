import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import CoordinatorLayout from '../layouts/CoordinatorLayout';

// Pages
import CoordinatorLogin from '../pages/auth/CoordinatorLogin';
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

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<CoordinatorLogin />} />

      {/* Root redirect */}
      <Route path="/" element={<Navigate to="/coordinator/dashboard" replace />} />

      {/* Protected Coordinator Area */}
      <Route
        path="/coordinator"
        element={
          <ProtectedRoute>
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

      {/* 404 fallback */}
      <Route path="*" element={<Navigate to="/coordinator/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
