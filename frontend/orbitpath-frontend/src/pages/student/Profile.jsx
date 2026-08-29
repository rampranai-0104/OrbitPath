import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../../components/shared/Loader';
import ErrorMessage from '../../components/shared/ErrorMessage';
import ProfileCard from '../../components/student/ProfileCard';
import * as studentService from '../../services/studentService';
import '../styles/Profile.css';

const Profile = () => {
  const { student } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await studentService.getStudentProfile();
        setProfile(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
        console.error('Profile fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [student]);

  const handleEdit = () => {
    setIsEditing(true);
    setError('');
    setSuccess('');
  };

  const handleCancel = async () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
    try {
      const data = await studentService.getStudentProfile();
      setProfile(data);
    } catch (err) {
      console.error('Profile reload error:', err);
    }
  };

  const handleChange = (field, value) => {
    setProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await studentService.updateStudentProfile(profile);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      const updated = await studentService.getStudentProfile();
      setProfile(updated);
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
      console.error('Profile update error:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader message="Loading profile..." />;

  return (
    <div className="profile-page">
      <div className="page-header">
        <h1>My Profile</h1>
        <p>View and manage your academic and personal information</p>
      </div>

      {success && (
        <div className="success-banner">
          ✅ {success}
        </div>
      )}

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError('')}
        />
      )}

      {profile && (
        <ProfileCard
          student={profile}
          isEditing={isEditing}
          onEdit={handleEdit}
          onCancel={handleCancel}
          onChange={handleChange}
          onSave={handleSave}
          loading={saving}
          error={error}
        />
      )}
    </div>
  );
};

export default Profile;
