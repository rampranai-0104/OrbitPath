// Formatting utilities for dates, currency, numbers, and risk levels

export const formatDate = (dateString, options = {}) => {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...options
    });
  } catch {
    return '—';
  }
};

export const formatTime = (dateString) => {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '—';
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return '—';
  }
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '—';
    return `${formatDate(date)} at ${formatTime(date)}`;
  } catch {
    return '—';
  }
};

export const getInitials = (firstName = '', lastName = '') => {
  const f = firstName ? firstName.charAt(0).toUpperCase() : '';
  const l = lastName ? lastName.charAt(0).toUpperCase() : '';
  return f + l || 'OP';
};

export const getRiskMeta = (level) => {
  const normalized = (level || '').toUpperCase();
  switch (normalized) {
    case 'CRITICAL':
      return { label: 'Critical Risk', className: 'badge-critical', color: '#b91c1c' };
    case 'HIGH':
      return { label: 'High Risk', className: 'badge-high', color: '#e11d48' };
    case 'MEDIUM':
      return { label: 'Medium Risk', className: 'badge-medium', color: '#b45309' };
    case 'LOW':
    default:
      return { label: 'Low Risk', className: 'badge-low', color: '#15803d' };
  }
};
