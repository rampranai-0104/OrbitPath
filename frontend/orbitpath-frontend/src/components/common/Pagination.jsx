import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems,
  itemsPerPage = 10
}) => {
  if (totalPages <= 1) return null;

  const startIdx = (currentPage - 1) * itemsPerPage + 1;
  const endIdx = totalItems ? Math.min(currentPage * itemsPerPage, totalItems) : currentPage * itemsPerPage;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 20px',
      borderTop: '1px solid var(--border-light)',
      backgroundColor: '#ffffff'
    }}>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        Showing <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{startIdx}</span> to{' '}
        <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{endIdx}</span>
        {totalItems ? ` of ${totalItems} entries` : ''}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
          Previous
        </button>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, padding: '0 8px' }}>
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-sm btn-secondary"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
        >
          Next
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
