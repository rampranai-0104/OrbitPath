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
  className = ''
}) => {
  return (
    <div className="form-group">
      {label && <label htmlFor={name}>{label} {required && <span className="required">*</span>}</label>}
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`input ${error ? 'input-error' : ''} ${className}`}
      />
      {error && <span className="error-text">{error}</span>}
    </div>
  );
};

export default Input;
