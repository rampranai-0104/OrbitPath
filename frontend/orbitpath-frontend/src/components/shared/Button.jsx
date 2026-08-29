import React from 'react';
import '../styles/Button.css';

const Button = ({ children, onClick, variant = 'primary', disabled = false, type = 'button', className = '' }) => {
  return (
    <button 
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-${variant} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;
