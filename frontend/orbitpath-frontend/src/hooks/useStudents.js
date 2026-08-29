import { useState, useEffect, useCallback } from 'react';
import coordinatorService from '../services/coordinatorService';

export const useStudents = (initialFilters = {}) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(initialFilters);

  const fetchStudents = useCallback(async (currentFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      // Build clean query params excluding empty strings
      const params = {};
      Object.keys(currentFilters).forEach((key) => {
        if (currentFilters[key] !== '' && currentFilters[key] !== undefined && currentFilters[key] !== null) {
          params[key] = currentFilters[key];
        }
      });

      const data = await coordinatorService.getStudents(params);
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load assigned students');
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchStudents(filters);
  }, [fetchStudents, filters]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const resetFilters = () => {
    setFilters({});
  };

  return {
    students,
    loading,
    error,
    filters,
    setFilters,
    updateFilter,
    resetFilters,
    refetch: fetchStudents
  };
};

export default useStudents;
