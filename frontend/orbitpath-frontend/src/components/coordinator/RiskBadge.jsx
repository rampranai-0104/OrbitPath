import React from 'react';
import { getRiskMeta } from '../../utils/formatters';

export const RiskBadge = ({ level = 'LOW', showDot = true, size = 'normal' }) => {
  const meta = getRiskMeta(level);

  return (
    <span
      className={`badge ${meta.className}`}
      style={{
        fontSize: size === 'small' ? '0.7rem' : '0.75rem',
        padding: size === 'small' ? '2px 7px' : '3px 9px'
      }}
    >
      {showDot && <span className="badge-indicator-dot" />}
      {meta.label}
    </span>
  );
};

export default RiskBadge;
