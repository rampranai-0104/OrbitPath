import React, { useState, useEffect } from 'react';
import opportunityService from '../../services/opportunityService';
import OpportunityCard from '../../components/coordinator/OpportunityCard';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { Sparkles, Plus, Search } from 'lucide-react';

export const Opportunities = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New opportunity modal
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('scholarship');
  const [provider, setProvider] = useState('');
  const [description, setDescription] = useState('');
  const [eligibilityCriteria, setEligibilityCriteria] = useState('');
  const [deadline, setDeadline] = useState('');
  const [link, setLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchOpportunities = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await opportunityService.getOpportunities();
      setOpportunities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading opportunities:', err);
      setError(err.response?.data?.message || err.message || 'Unable to load opportunities catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setModalError('Opportunity title is required.');
      return;
    }

    setIsSubmitting(true);
    setModalError('');

    try {
      await opportunityService.createOpportunity({
        title: title.trim(),
        type,
        provider: provider.trim(),
        description: description.trim(),
        eligibilityCriteria: eligibilityCriteria.trim(),
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
        link: link.trim()
      });

      setShowModal(false);
      setTitle('');
      setProvider('');
      setDescription('');
      setEligibilityCriteria('');
      setDeadline('');
      setLink('');
      fetchOpportunities();
    } catch (err) {
      setModalError(err.response?.data?.message || err.message || 'Failed to publish opportunity.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = opportunities.filter((op) => {
    const matchesCategory = !categoryFilter || op.type === categoryFilter;
    const matchesSearch =
      !search ||
      op.title?.toLowerCase().includes(search.toLowerCase()) ||
      op.provider?.toLowerCase().includes(search.toLowerCase()) ||
      op.description?.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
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
            Opportunities & Programs
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Curate and share scholarships, corporate internships, and skill training workshops for students.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
          style={{ gap: '6px' }}
        >
          <Plus size={16} />
          Post New Opportunity
        </button>
      </div>

      {/* Filters and search */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-body" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: '240px' }}>
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search opportunities by title, provider, or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ minWidth: '170px' }}>
              <select
                className="form-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter opportunity category"
              >
                <option value="">All Categories</option>
                <option value="scholarship">Scholarships</option>
                <option value="internship">Internships</option>
                <option value="training">Skill Training</option>
                <option value="competition">Competitions & Hackathons</option>
                <option value="career_program">Career Programs</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <Loader message="Loading opportunities catalog..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchOpportunities} />
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Sparkles}
            title="No opportunities found"
            description="There are currently no programs listed matching your filters. Add one to guide your students!"
            actionText="Post First Opportunity"
            onAction={() => setShowModal(true)}
          />
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '20px'
        }}>
          {filtered.map((op) => (
            <OpportunityCard key={op._id} opportunity={op} />
          ))}
        </div>
      )}

      {/* Post Opportunity Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Post Opportunity for Students"
        maxWidth="600px"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCreate}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Publishing...' : 'Publish Opportunity'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate}>
          {modalError && (
            <div className="error-banner" style={{ marginBottom: '16px' }}>
              <span>{modalError}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="op-title">Opportunity Title *</label>
            <input
              id="op-title"
              type="text"
              className="form-input"
              placeholder="E.g. JP Morgan STEM Excellence Scholarship 2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="op-type">Category *</label>
              <select
                id="op-type"
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="scholarship">Scholarship</option>
                <option value="internship">Internship</option>
                <option value="training">Training / Workshop</option>
                <option value="competition">Competition / Hackathon</option>
                <option value="career_program">Career Mentorship</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="op-provider">Provider / Sponsor</label>
              <input
                id="op-provider"
                type="text"
                className="form-input"
                placeholder="E.g. OrbitPath Foundation / Partner Tech"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="op-desc">Description</label>
            <textarea
              id="op-desc"
              className="form-textarea"
              placeholder="Details on benefits, stipend, learning objectives..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="op-eligibility">Eligibility Criteria</label>
            <input
              id="op-eligibility"
              type="text"
              className="form-input"
              placeholder="E.g. Grade 10+ with 75%+ marks and attendance"
              value={eligibilityCriteria}
              onChange={(e) => setEligibilityCriteria(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="op-deadline">Application Deadline</label>
              <input
                id="op-deadline"
                type="date"
                className="form-input"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="op-link">External Application URL</label>
              <input
                id="op-link"
                type="url"
                className="form-input"
                placeholder="https://..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Opportunities;
