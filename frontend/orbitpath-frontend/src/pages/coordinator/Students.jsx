import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useStudents from '../../hooks/useStudents';
import StudentTable from '../../components/coordinator/StudentTable';
import StudentCard from '../../components/coordinator/StudentCard';
import StudentSearch from '../../components/coordinator/StudentSearch';
import StudentFilters from '../../components/coordinator/StudentFilters';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { Users, FileSpreadsheet, Plus } from 'lucide-react';

export const Students = () => {
  const {
    students,
    loading,
    error,
    filters,
    updateFilter,
    resetFilters,
    refetch
  } = useStudents();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalItems = students.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedStudents = students.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div>
      {/* Page Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Assigned Students
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Manage student profiles, performance health, and risk levels across your learning center.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/coordinator/import" className="btn btn-primary" style={{ gap: '6px' }}>
            <FileSpreadsheet size={16} />
            Import Students
          </Link>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-body" style={{ padding: '16px 20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap'
          }}>
            <StudentSearch
              value={filters.search || ''}
              onChange={(val) => {
                updateFilter('search', val);
                setCurrentPage(1);
              }}
            />

            <StudentFilters
              filters={filters}
              onFilterChange={(key, val) => {
                updateFilter(key, val);
                setCurrentPage(1);
              }}
              onReset={() => {
                resetFilters();
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Student Directory Table & Responsive Mobile Cards */}
      <div className="card">
        {loading ? (
          <Loader message="Loading student records..." />
        ) : error ? (
          <div style={{ padding: '24px' }}>
            <ErrorMessage message={error} onRetry={refetch} />
          </div>
        ) : students.length === 0 ? (
          <div style={{ padding: '32px' }}>
            <EmptyState
              icon={Users}
              title="No students found"
              description={
                filters.search || filters.riskLevel || filters.grade
                  ? 'No students matched your search criteria. Try clearing some filters.'
                  : 'You do not have any assigned students in your center yet. Import a student roster to get started.'
              }
              actionText={
                filters.search || filters.riskLevel || filters.grade
                  ? 'Clear All Filters'
                  : 'Import Students via CSV'
              }
              onAction={
                filters.search || filters.riskLevel || filters.grade
                  ? resetFilters
                  : () => window.location.href = '/coordinator/import'
              }
            />
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="table-responsive" style={{ display: 'block' }}>
              <StudentTable students={paginatedStudents} />
            </div>

            {/* Pagination Controls */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={(p) => setCurrentPage(p)}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Students;
