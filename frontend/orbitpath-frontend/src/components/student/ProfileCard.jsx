import React from 'react';
import '../styles/ProfileCard.css';
import Button from '../shared/Button';

const ProfileCard = ({ student, isEditing, onEdit, onCancel, onChange, onSave, loading, error }) => {
  if (!student) {
    return <div className="profile-card empty">Loading profile...</div>;
  }

  const formatArray = (arr) => {
    if (!arr) return 'None specified';
    if (Array.isArray(arr)) return arr.length ? arr.join(', ') : 'None specified';
    return String(arr);
  };

  return (
    <div className="profile-card">
      <div className="profile-header">
        <div className="profile-avatar">
          {student.firstName?.charAt(0) || student.lastName?.charAt(0) || 'S'}
        </div>
        <div className="profile-info">
          <h2>{student.firstName} {student.lastName}</h2>
          <p className="email">{student.email}</p>
          <div className="profile-badges">
            <span className="badge roll-badge">Roll No: {student.rollNo || 'N/A'}</span>
            {student.programme && <span className="badge programme-badge">{student.programme}</span>}
            {student.status && <span className="badge status-badge">{student.status}</span>}
          </div>
        </div>
      </div>

      <div className="profile-details">
        {isEditing ? (
          <form className="profile-form" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
            <div className="form-section-title">Personal Information</div>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input 
                  type="text" 
                  value={student.firstName || ''} 
                  onChange={(e) => onChange('firstName', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input 
                  type="text" 
                  value={student.lastName || ''} 
                  onChange={(e) => onChange('lastName', e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number</label>
                <input 
                  type="tel" 
                  placeholder="+91 9876543210"
                  value={student.phone || ''} 
                  onChange={(e) => onChange('phone', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select 
                  value={student.gender || ''} 
                  onChange={(e) => onChange('gender', e.target.value)}
                >
                  <option value="">Select Gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer Not to Say</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Date of Birth</label>
                <input 
                  type="date" 
                  value={student.dateOfBirth ? String(student.dateOfBirth).split('T')[0] : ''} 
                  onChange={(e) => onChange('dateOfBirth', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Programme</label>
                <select
                  value={student.programme || ''}
                  onChange={(e) => onChange('programme', e.target.value)}
                >
                  <option value="">Select Programme</option>
                  <option value="SETHU">SETHU</option>
                  <option value="STAMBHA">STAMBHA</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Address</label>
                <input 
                  type="text" 
                  placeholder="Street / Locality"
                  value={student.address || ''} 
                  onChange={(e) => onChange('address', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>State</label>
                <input 
                  type="text" 
                  placeholder="State"
                  value={student.state || ''} 
                  onChange={(e) => onChange('state', e.target.value)}
                />
              </div>
            </div>

            <div className="form-section-title">Academic & Institutional Details</div>
            <div className="form-row">
              <div className="form-group">
                <label>Grade / Class</label>
                <input 
                  type="text" 
                  value={student.grade || ''} 
                  onChange={(e) => onChange('grade', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Section</label>
                <input 
                  type="text" 
                  value={student.section || ''} 
                  onChange={(e) => onChange('section', e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Education Level</label>
                <select
                  value={student.educationLevel || ''}
                  onChange={(e) => onChange('educationLevel', e.target.value)}
                >
                  <option value="">Select Education Level</option>
                  <option value="MIDDLE_SCHOOL">Middle School</option>
                  <option value="HIGH_SCHOOL">High School</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="DIPLOMA">Diploma</option>
                  <option value="BACHELORS">Bachelors</option>
                  <option value="MASTERS">Masters</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Institution / School / College</label>
                <input 
                  type="text" 
                  value={student.institution || ''} 
                  onChange={(e) => onChange('institution', e.target.value)}
                />
              </div>
            </div>

            <div className="form-section-title">Aspirations & Goals</div>
            <div className="form-group full-width">
              <label>Aspirations / Career Ambitions</label>
              <textarea 
                rows="3"
                placeholder="Share your future aspirations and career targets..."
                value={student.aspirations || ''} 
                onChange={(e) => onChange('aspirations', e.target.value)}
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="form-actions">
              <Button type="submit" variant="success" disabled={loading}>
                {loading ? 'Saving...' : '💾 Save Changes'}
              </Button>
              <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <>
            <div className="details-grid">
              <div className="detail-item">
                <span className="detail-label">Roll Number:</span>
                <span className="detail-value">{student.rollNo || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{student.email || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">{student.phone || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Gender:</span>
                <span className="detail-value">{student.gender || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Date of Birth:</span>
                <span className="detail-value">
                  {student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Programme:</span>
                <span className="detail-value">{student.programme || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Grade & Section:</span>
                <span className="detail-value">{student.grade || 'N/A'} - {student.section || 'A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Education Level:</span>
                <span className="detail-value">{student.educationLevel || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Institution:</span>
                <span className="detail-value">{student.institution || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Learning Center:</span>
                <span className="detail-value">
                  {student.learningCenter?.name || student.learningCenter || 'N/A'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Address:</span>
                <span className="detail-value">
                  {[student.address, student.state].filter(Boolean).join(', ') || 'N/A'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Attendance:</span>
                <span className="detail-value">{student.attendancePercentage ?? 100}%</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Performance Score:</span>
                <span className="detail-value">{student.performanceScore ?? 75}/100</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Risk Level:</span>
                <span className={`detail-value risk-${student.riskLevel?.toLowerCase() || 'low'}`}>
                  {student.riskLevel || 'LOW'}
                </span>
              </div>
            </div>

            {student.aspirations && (
              <div className="aspirations-section">
                <h4>🎯 Aspirations</h4>
                <p>{student.aspirations}</p>
              </div>
            )}

            {(student.interests?.length > 0 || student.strengths?.length > 0 || student.challenges?.length > 0) && (
              <div className="tags-section">
                {student.interests?.length > 0 && (
                  <div className="tag-group">
                    <span className="tag-group-label">Interests:</span>
                    <span className="tag-group-content">{formatArray(student.interests)}</span>
                  </div>
                )}
                {student.strengths?.length > 0 && (
                  <div className="tag-group">
                    <span className="tag-group-label">Strengths:</span>
                    <span className="tag-group-content">{formatArray(student.strengths)}</span>
                  </div>
                )}
                {student.challenges?.length > 0 && (
                  <div className="tag-group">
                    <span className="tag-group-label">Challenges:</span>
                    <span className="tag-group-content">{formatArray(student.challenges)}</span>
                  </div>
                )}
              </div>
            )}

            <div className="card-actions">
              <Button variant="primary" onClick={onEdit}>
                ✏️ Edit Profile
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProfileCard;
