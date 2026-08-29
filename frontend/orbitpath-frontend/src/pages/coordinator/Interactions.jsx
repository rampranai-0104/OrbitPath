import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import interactionService from '../../services/interactionService';
import coordinatorService from '../../services/coordinatorService';
import InteractionForm from '../../components/coordinator/InteractionForm';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import {
  MessageSquareCheck,
  Plus,
  Search,
  Calendar,
  User,
  Tag,
  ChevronRight
} from 'lucide-react';
import { formatDate, formatTime } from '../../utils/formatters';

export const Interactions = () => {
  const [interactions, setInteractions] = useState([]);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchInteractions = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await interactionService.getInteractions();
      setInteractions(Array.isArray(data) ? data : []);

      try {
        const studentList = await coordinatorService.getStudents();
        setStudents(studentList || []);
      } catch {
        setStudents([]);
      }
    } catch (err) {
      console.error('Error loading interactions:', err);
      setError(err.response?.data?.message || err.message || 'Unable to load interaction history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInteractions();
  }, []);

  const filtered = interactions.filter((item) => {
    const sName = item.student ? `${item.student.firstName} ${item.student.lastName}` : '';
    const matchesSearch =
      !search ||
      sName.toLowerCase().includes(search.toLowerCase()) ||
      item.notes?.toLowerCase().includes(search.toLowerCase()) ||
      item.outcome?.toLowerCase().includes(search.toLowerCase());

    const matchesType = !typeFilter || item.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div>
      {/* Header */}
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
            Interactions Log
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Permanent record of 1-on-1 counseling, academic mentorship, and career discussions.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
          style={{ gap: '6px' }}
        >
          <Plus size={16} />
          Log Interaction
        </button>
      </div>

      {/* Filter and Search */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-body" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: '240px' }}>
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search notes, student name, or outcomes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ minWidth: '160px' }}>
              <select
                className="form-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter interaction type"
              >
                <option value="">All Session Types</option>
                <option value="COUNSELLING">Counselling</option>
                <option value="ACADEMIC">Academic Mentoring</option>
                <option value="CAREER">Career Guidance</option>
                <option value="PERSONAL">Personal Well-being</option>
                <option value="FOLLOW_UP">Follow-up Check</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <Loader message="Loading interaction timeline..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchInteractions} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={MessageSquareCheck}
            title="No interactions logged"
            description={
              search || typeFilter
                ? 'No interaction records match your current filters.'
                : 'Begin recording student touchpoints, career guidance, and academic check-ins.'
            }
            actionText="Record New Interaction"
            onAction={() => setShowModal(true)}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filtered.map((item) => {
            const student = item.student;
            const studentName = student ? `${student.firstName} ${student.lastName}` : 'Assigned Student';

            return (
              <div key={item._id} className="card">
                <div className="card-body" style={{ padding: '18px 22px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                      <div className="timeline-time-col" style={{ minWidth: '100px', flexShrink: 0 }}>
                        <div style={{ fontWeight: 600 }}>{formatDate(item.date)}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{formatTime(item.date)}</div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <span className="badge badge-purple">
                            {item.type || 'COUNSELLING'}
                          </span>

                          {student && (
                            <Link
                              to={`/coordinator/students/${student._id}`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.92rem',
                                fontWeight: 600,
                                color: 'var(--text-main)'
                              }}
                            >
                              <User size={14} style={{ color: 'var(--text-muted)' }} />
                              {studentName} ({student.rollNo})
                            </Link>
                          )}
                        </div>

                        <p style={{
                          fontSize: '0.88rem',
                          color: 'var(--text-secondary)',
                          marginTop: '8px',
                          lineHeight: 1.6
                        }}>
                          {item.notes}
                        </p>

                        {item.outcome && (
                          <div style={{
                            marginTop: '10px',
                            padding: '8px 12px',
                            backgroundColor: 'var(--bg-subtle)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.82rem',
                            color: 'var(--text-main)'
                          }}>
                            <strong>Agreed Outcome / Next Action:</strong> {item.outcome}
                          </div>
                        )}

                        {item.tags && item.tags.length > 0 && (
                          <div style={{ display: 'flex', gap: '6px', marginTop: '10px', flexWrap: 'wrap' }}>
                            {item.tags.map((tag, idx) => (
                              <span key={idx} className="badge badge-neutral" style={{ fontSize: '0.68rem', gap: '3px' }}>
                                <Tag size={10} />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {student?._id && (
                      <Link
                        to={`/coordinator/students/${student._id}`}
                        className="btn btn-sm btn-outline"
                        style={{ gap: '4px', flexShrink: 0 }}
                      >
                        Student
                        <ChevronRight size={14} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Log Interaction Modal */}
      <InteractionForm
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        studentsList={students}
        onSuccess={fetchInteractions}
      />
    </div>
  );
};

export default Interactions;
