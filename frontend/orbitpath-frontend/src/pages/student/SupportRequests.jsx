import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import EmptyState from '../../components/shared/EmptyState';
import SupportRequestForm from '../../components/student/SupportRequestForm';
import Button from '../../components/shared/Button';
import * as studentService from '../../services/studentService';
import '../styles/SupportRequests.css';

const STATUS_FILTERS = [
  { value: '', label: 'All Requests' },
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' }
];

const SupportRequests = () => {
  const { student } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [requests, setRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchRequests = async (filter = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await studentService.getSupportRequests(filter);
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load support requests');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests(statusFilter);
  }, [student, statusFilter]);

  const handleSubmitRequest = async (formData) => {
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await studentService.createSupportRequest(formData);
      setSuccess('Support request submitted successfully! Your coordinator has been notified.');
      setShowForm(false);
      
      await fetchRequests(statusFilter);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to submit support request');
      console.error('Submit error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (String(status).toUpperCase()) {
      case 'OPEN': return '#f59e0b';
      case 'IN_PROGRESS': return '#3b82f6';
      case 'RESOLVED': return '#22c55e';
      case 'CLOSED': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getPriorityColor = (priority) => {
    switch (String(priority).toUpperCase()) {
      case 'HIGH': return '#ef4444';
      case 'MEDIUM': return '#f59e0b';
      case 'LOW': return '#22c55e';
      default: return '#6b7280';
    }
  };

  if (loading && requests.length === 0) return <Loader message="Loading support requests..." />;

  return (
    <div className="support-requests-page">
      <div className="page-header">
        <div className="header-text">
          <h1>Support & Mentorship Requests</h1>
          <p>Reach out to coordinators for academic, career, financial, or personal mentorship</p>
        </div>
        {!showForm && (
          <Button 
            variant="primary"
            onClick={() => {
              setError('');
              setShowForm(true);
            }}
          >
            ➕ New Support Request
          </Button>
        )}
      </div>

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError('')}
        />
      )}

      {success && (
        <div className="success-banner">
          ✅ {success}
        </div>
      )}

      {showForm && (
        <div className="form-panel-wrapper">
          <SupportRequestForm
            onSubmit={handleSubmitRequest}
            isLoading={submitting}
            error={error}
            onCancel={() => {
              setShowForm(false);
              setError('');
            }}
          />
        </div>
      )}

      {/* Filter Tabs */}
      <div className="support-toolbar">
        <div className="filter-tabs">
          {STATUS_FILTERS.map(tab => (
            <button
              key={tab.value}
              className={`filter-tab ${statusFilter === tab.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="requests-container">
        {requests.length > 0 ? (
          <div className="requests-grid">
            {requests.map(request => {
              const reqSubject = request.subject || request.title || 'Support Request';
              const reqCategory = request.category || 'OTHER';
              const reqPriority = request.priority || 'MEDIUM';
              const reqStatus = request.status || 'OPEN';

              return (
                <div key={request._id} className="request-card">
                  <div className="request-header">
                    <div className="request-title-area">
                      <h3>{reqSubject}</h3>
                      <span className="category-pill">{reqCategory}</span>
                    </div>
                    <div className="request-badges">
                      <span 
                        className="priority-pill"
                        style={{ borderColor: getPriorityColor(reqPriority), color: getPriorityColor(reqPriority) }}
                      >
                        {reqPriority} Priority
                      </span>
                      <span 
                        className="status-pill"
                        style={{ backgroundColor: getStatusColor(reqStatus) }}
                      >
                        {reqStatus.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <p className="request-description">{request.description}</p>

                  <div className="request-footer">
                    <span className="meta-time">
                      📅 Submitted on {new Date(request.createdAt).toLocaleDateString()} at {new Date(request.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {request.response && (
                    <div className="request-response-box">
                      <div className="response-header">
                        <span>💬 Coordinator Response:</span>
                      </div>
                      <p>{request.response}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No Support Requests Found"
            message={statusFilter ? `No ${statusFilter.toLowerCase().replace('_', ' ')} requests found.` : "You haven't submitted any support requests yet."}
            icon="🤝"
            action={
              !showForm && (
                <Button variant="primary" onClick={() => setShowForm(true)}>
                  Create Your First Request
                </Button>
              )
            }
          />
        )}
      </div>
    </div>
  );
};

export default SupportRequests;
