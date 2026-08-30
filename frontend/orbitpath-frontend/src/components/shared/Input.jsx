import React from 'react';
import '../styles/Input.css';

const Input = ({ 
  label, 
  type = 'text', 
  name, 
  value, 
  onChange, 
  placeholder = '', 
  error = '', 
  required = false,
  className = '',
  icon: Icon
}) => {
  return (
    <div className="form-group">
      {label && <label htmlFor={name}>{label} {required && <span className="required">*</span>}</label>}
      <div className="input-wrapper">
        {Icon && <span className="input-icon"><Icon size={18} /></span>}
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`input ${error ? 'input-error' : ''} ${Icon ? 'input-with-icon' : ''} ${className}`}
        />
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  );
};

export default Input;
