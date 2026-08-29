import React, { useState } from 'react';
import '../styles/SupportRequestForm.css';
import Button from '../shared/Button';
import Input from '../shared/Input';

const CATEGORIES = [
  { value: 'ACADEMIC', label: 'Academic Support' },
  { value: 'CAREER', label: 'Career Guidance' },
  { value: 'FINANCIAL', label: 'Financial Assistance' },
  { value: 'PERSONAL', label: 'Personal Mentorship' },
  { value: 'TECHNICAL', label: 'Technical Help' },
  { value: 'COLLEGE', label: 'College / Admissions' },
  { value: 'OTHER', label: 'Other' }
];

const PRIORITIES = [
  { value: 'LOW', label: 'Low Priority' },
  { value: 'MEDIUM', label: 'Medium Priority' },
  { value: 'HIGH', label: 'High Priority' }
];

const SupportRequestForm = ({ onSubmit, isLoading, error, onCancel = null }) => {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category: 'ACADEMIC',
    priority: 'MEDIUM'
  });

  const [validationErrors, setValidationErrors] = useState({});

  const validateForm = () => {
    const errors = {};
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    }
    if (!formData.category) {
      errors.category = 'Category is required';
    }
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters long';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <form className="support-request-form" onSubmit={handleSubmit}>
      <div className="form-title">
        <h3>Submit Support Request</h3>
        <p>Your coordinator will review your request and provide guidance.</p>
      </div>

      {error && (
        <div className="error-alert">
          ⚠️ {error}
        </div>
      )}

      <Input
        label="Subject / Topic"
        name="subject"
        value={formData.subject}
        onChange={(e) => handleChange('subject', e.target.value)}
        placeholder="e.g. Guidance on choosing electives or career track"
        error={validationErrors.subject}
        required
      />

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="category">
            Category <span className="required">*</span>
          </label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className={`input ${validationErrors.category ? 'input-error' : ''}`}
          >
            {CATEGORIES.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
          {validationErrors.category && (
            <span className="error-text">{validationErrors.category}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="priority">
            Priority <span className="required">*</span>
          </label>
          <select
            id="priority"
            value={formData.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
            className="input"
          >
            {PRIORITIES.map(pri => (
              <option key={pri.value} value={pri.value}>{pri.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="description">
          Description (min 10 characters) <span className="required">*</span>
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Please describe what support or guidance you require in detail..."
          className={`input ${validationErrors.description ? 'input-error' : ''}`}
          rows="4"
        ></textarea>
        {validationErrors.description && (
          <span className="error-text">{validationErrors.description}</span>
        )}
      </div>

      <div className="form-actions">
        <Button 
          type="submit"
          variant="success"
          disabled={isLoading}
        >
          {isLoading ? 'Submitting...' : '✉️ Submit Request'}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default SupportRequestForm;
