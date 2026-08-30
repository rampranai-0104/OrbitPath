import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../common/Loader';

export const ProtectedRoute = ({ children, allowedRole = 'coordinator' }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullPage message="Authenticating session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role verification
  if (allowedRole && user?.role !== allowedRole) {
    // If student tries to visit coordinator area -> redirect to student dashboard
    if (user?.role === 'student') {
      return <Navigate to="/student/dashboard" replace />;
    }
    // If coordinator tries to visit student area -> redirect to coordinator dashboard
    if (user?.role === 'coordinator') {
      return <Navigate to="/coordinator/dashboard" replace />;
    }

    return (
      <div style={{
        padding: '60px 20px',
        textAlign: 'center',
        maxWidth: '500px',
        margin: '0 auto'
      }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '12px' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Your account role does not have permission to view this section.
        </p>
        <a href="/login" className="btn btn-secondary">
          Return to Login
        </a>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
