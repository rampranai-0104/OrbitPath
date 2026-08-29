import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';

export const StudentFilters = ({
  filters = {},
  onFilterChange,
  onReset
}) => {
  const hasActiveFilters = Boolean(
    filters.riskLevel ||
    filters.grade ||
    filters.status ||
    filters.sortBy
  );

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      flexWrap: 'wrap'
    }}>
      {/* Risk Filter */}
      <div style={{ minWidth: '130px' }}>
        <select
          className="form-select"
          value={filters.riskLevel || ''}
          onChange={(e) => onFilterChange('riskLevel', e.target.value)}
          aria-label="Filter by risk level"
        >
          <option value="">All Risk Levels</option>
          <option value="CRITICAL">Critical Risk</option>
          <option value="HIGH">High Risk</option>
          <option value="MEDIUM">Medium Risk</option>
          <option value="LOW">Low Risk</option>
        </select>
      </div>

      {/* Grade Filter */}
      <div style={{ minWidth: '120px' }}>
        <select
          className="form-select"
          value={filters.grade || ''}
          onChange={(e) => onFilterChange('grade', e.target.value)}
          aria-label="Filter by grade"
        >
          <option value="">All Grades</option>
          <option value="Grade 10">Grade 10</option>
          <option value="Grade 11">Grade 11</option>
          <option value="Grade 12">Grade 12</option>
          <option value="B.Tech 1st Year">B.Tech 1st Year</option>
          <option value="B.Tech 2nd Year">B.Tech 2nd Year</option>
        </select>
      </div>

      {/* Status Filter */}
      <div style={{ minWidth: '120px' }}>
        <select
          className="form-select"
          value={filters.status || ''}
          onChange={(e) => onFilterChange('status', e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="GRADUATED">Graduated</option>
          <option value="DROPPED">Dropped</option>
        </select>
      </div>

      {/* Sort By */}
      <div style={{ minWidth: '150px' }}>
        <select
          className="form-select"
          value={filters.sortBy || ''}
          onChange={(e) => onFilterChange('sortBy', e.target.value)}
          aria-label="Sort students"
        >
          <option value="">Sort: Default</option>
          <option value="riskDesc">Risk: Highest First</option>
          <option value="attendanceAsc">Attendance: Lowest First</option>
          <option value="attendanceDesc">Attendance: Highest First</option>
          <option value="marksAsc">Marks: Lowest First</option>
          <option value="marksDesc">Marks: Highest First</option>
        </select>
      </div>

      {/* Reset button */}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          className="btn btn-sm btn-secondary"
          title="Reset filters"
          style={{ height: '38px', padding: '0 12px' }}
        >
          <RotateCcw size={14} />
          Reset
        </button>
      )}
    </div>
  );
};

export default StudentFilters;
