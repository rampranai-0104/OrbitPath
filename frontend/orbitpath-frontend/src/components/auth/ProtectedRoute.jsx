import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../common/Loader';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isCoordinator, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullPage message="Authenticating session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isCoordinator) {
    return (
      <div style={{
        padding: '60px 20px',
        textAlign: 'center',
        maxWidth: '500px',
        margin: '0 auto'
      }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '12px' }}>Unauthorized Access</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          This portal is restricted strictly to assigned Educational Coordinators.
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
