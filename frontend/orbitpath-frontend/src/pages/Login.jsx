import React, { useState, useEffect } from 'react';
import { Mail, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/shared/Button';
import Input from '../components/shared/Input';
import ErrorMessage from '../components/shared/ErrorMessage';
import Loader from '../components/shared/Loader';
import api from '../services/api';
import '../pages/styles/Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/student/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.email || !formData.password) {
      setError('Email and password are required');
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/auth/login', formData);
      
      if (response.data.success) {
        const { token, user, student } = response.data;
        login(user, student, token);
        navigate('/student/dashboard');
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        <div className="login-card">
          <div className="login-header">
            <h1>🛰️ OrbitPath</h1>
            <p>Your Learning Journey Starts Here</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <ErrorMessage 
                message={error}
                onDismiss={() => setError('')}
              />
            )}

            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              icon={Mail}
              required
            />

            <Input
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              icon={Lock}
              required
            />

            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="login-btn"
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          <div className="login-footer">
            <p>Having trouble logging in?</p>
            <a href="/help">Contact Support</a>
          </div>
        </div>

        <div className="login-sidebar">
          <div className="feature-list">
            <div className="feature-item">
              <span className="feature-icon">📊</span>
              <span>Track Your Progress</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎯</span>
              <span>Set Career Goals</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🏆</span>
              <span>Showcase Achievements</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🤝</span>
              <span>Get Support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
