import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { GraduationCap, Lock, Mail, ArrowRight, ShieldCheck, User } from 'lucide-react';

export const CoordinatorLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const result = await login(email, password);

      // Smart redirection based on user role
      if (result?.role === 'coordinator') {
        const from = location.state?.from?.pathname || '/coordinator/dashboard';
        navigate(from, { replace: true });
      } else if (result?.role === 'student') {
        navigate('/student/dashboard', { replace: true });
      } else {
        navigate('/coordinator/dashboard', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCoordinatorDemoFill = () => {
    setEmail('kdhanu0607@gmail.com');
    setPassword('Password123!');
    setErrorMsg('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--bg-page)',
      padding: '24px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '440px',
        backgroundColor: '#ffffff',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-light)',
        boxShadow: 'var(--shadow-lg)',
        padding: '36px 32px'
      }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '52px',
            height: '52px',
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%)',
            color: '#ffffff',
            marginBottom: '14px',
            boxShadow: '0 6px 14px rgba(99, 102, 241, 0.25)'
          }}>
            <GraduationCap size={28} />
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            OrbitPath
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Unified Education & Career Portal
          </p>
        </div>

        {errorMsg && (
          <div className="error-banner" style={{ marginBottom: '20px' }}>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div className="search-input-wrapper">
              <Mail size={16} />
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="your.email@orbitpath.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="password">Password</label>
            </div>
            <div className="search-input-wrapper">
              <Lock size={16} />
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px' }}
            disabled={isLoading}
          >
            {isLoading ? (
              'Signing in...'
            ) : (
              <>
                Sign In to OrbitPath
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Helper */}
        <div style={{
          marginTop: '24px',
          paddingTop: '20px',
          borderTop: '1px solid var(--border-light)',
          textAlign: 'center'
        }}>
          <button
            type="button"
            onClick={handleCoordinatorDemoFill}
            className="btn btn-sm btn-outline-primary"
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            <ShieldCheck size={15} />
            Auto-fill Coordinator Demo Credentials
          </button>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
            kdhanu0607@gmail.com &bull; Password123!
          </span>
        </div>

        {/* Student activation prompt */}
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <Link to="/set-password" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Received an onboarding invite? <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Set your password</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CoordinatorLogin;
