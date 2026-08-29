import React from 'react';
import { ExternalLink, Calendar, Building, Sparkles } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const OpportunityCard = ({ opportunity }) => {
  const isExpired = opportunity.deadline && new Date(opportunity.deadline) < new Date();

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', gap: '8px' }}>
          <span className="badge badge-purple" style={{ textTransform: 'capitalize' }}>
            {opportunity.type ? opportunity.type.replace('_', ' ') : 'Opportunity'}
          </span>
          {opportunity.deadline && (
            <span style={{
              fontSize: '0.75rem',
              color: isExpired ? 'var(--danger-text)' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <Calendar size={13} />
              {isExpired ? 'Expired' : `Due: ${formatDate(opportunity.deadline)}`}
            </span>
          )}
        </div>

        <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
          {opportunity.title}
        </h3>

        {opportunity.provider && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            marginBottom: '10px'
          }}>
            <Building size={14} style={{ color: 'var(--text-muted)' }} />
            <span>{opportunity.provider}</span>
          </div>
        )}

        <p style={{
          fontSize: '0.85rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.5,
          marginBottom: '14px',
          flex: 1
        }}>
          {opportunity.description}
        </p>

        {opportunity.eligibilityCriteria && (
          <div style={{
            padding: '8px 12px',
            backgroundColor: 'var(--bg-subtle)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
            marginBottom: '14px'
          }}>
            <span style={{ fontWeight: 600, display: 'block', color: 'var(--text-main)', marginBottom: '2px' }}>
              Eligibility Criteria:
            </span>
            {opportunity.eligibilityCriteria}
          </div>
        )}

        {opportunity.link && (
          <a
            href={opportunity.link.startsWith('http') ? opportunity.link : `https://${opportunity.link}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-primary"
            style={{ width: '100%', marginTop: 'auto', gap: '6px' }}
          >
            Apply / View Details
            <ExternalLink size={14} />
          </a>
        )}
      </div>
    </div>
  );
};

export default OpportunityCard;
