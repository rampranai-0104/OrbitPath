import api from './api';
import studentStore from '../offline/studentStore';
import networkStatus from '../offline/networkStatus';
import tokenStorage from '../utils/tokenStorage';

const getUserId = () => {
  const user = tokenStorage.getUser();
  return user?._id || user?.id || 'current_student';
};

// Student Profile
export const getStudentProfile = async () => {
  const userId = getUserId();
  if (!networkStatus.isOnline()) {
    const cached = await studentStore.getProfile(userId);
    if (cached) return cached;
  }

  try {
    const response = await api.get('/students/me');
    if (response.data) {
      await studentStore.saveProfile(response.data, userId);
    }
    return response.data;
  } catch (err) {
    const cached = await studentStore.getProfile(userId);
    if (cached) return cached;
    throw err;
  }
};

export const updateStudentProfile = async (data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.put('/students/me', data);
  return response.data;
};

export const getStudentData = async () => {
  const userId = getUserId();
  if (!networkStatus.isOnline()) {
    const profile = await studentStore.getProfile(userId);
    const progress = await studentStore.getProgress(userId);
    if (profile) {
      return { profile, progress: progress || {} };
    }
  }

  try {
    const response = await api.get('/students/me/data');
    if (response.data) {
      if (response.data.profile) await studentStore.saveProfile(response.data.profile, userId);
      if (response.data.progress) await studentStore.saveProgress(response.data.progress, userId);
    }
    return response.data;
  } catch (err) {
    const profile = await studentStore.getProfile(userId);
    const progress = await studentStore.getProgress(userId);
    if (profile) return { profile, progress: progress || {} };
    throw err;
  }
};

// Academic Records
export const getAcademicRecords = async () => {
  const userId = getUserId();
  if (!networkStatus.isOnline()) {
    return await studentStore.getAcademicRecords(userId);
  }

  try {
    const response = await api.get('/academics/me');
    if (Array.isArray(response.data)) {
      await studentStore.saveAcademicRecords(response.data, userId);
    }
    return response.data;
  } catch {
    return await studentStore.getAcademicRecords(userId);
  }
};

export const getAcademicRecordById = async (id) => {
  const response = await api.get(`/academics/me/${id}`);
  return response.data;
};

export const createAcademicRecord = async (data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.post('/academics', data);
  return response.data;
};

export const updateAcademicRecord = async (id, data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.put(`/academics/${id}`, data);
  return response.data;
};

// Skills
export const getAvailableSkills = async () => {
  const response = await api.get('/skills');
  return response.data;
};

export const getMySkills = async () => {
  const userId = getUserId();
  if (!networkStatus.isOnline()) {
    return await studentStore.getSkills(userId);
  }

  try {
    const response = await api.get('/skills/me');
    if (Array.isArray(response.data)) {
      await studentStore.saveSkills(response.data, userId);
    }
    return response.data;
  } catch {
    return await studentStore.getSkills(userId);
  }
};

export const addMySkill = async (data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.post('/skills/me', data);
  return response.data;
};

export const updateMySkill = async (id, data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.put(`/skills/me/${id}`, data);
  return response.data;
};

export const removeMySkill = async (id) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.delete(`/skills/me/${id}`);
  return response.data;
};

// Career Goals
export const getMyCareerGoals = async () => {
  const userId = getUserId();
  if (!networkStatus.isOnline()) {
    return await studentStore.getCareerGoals(userId);
  }

  try {
    const response = await api.get('/career-goals/me');
    if (Array.isArray(response.data)) {
      await studentStore.saveCareerGoals(response.data, userId);
    }
    return response.data;
  } catch {
    return await studentStore.getCareerGoals(userId);
  }
};

export const createCareerGoal = async (data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.post('/career-goals', data);
  return response.data;
};

export const updateCareerGoal = async (id, data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.put(`/career-goals/${id}`, data);
  return response.data;
};

export const deleteCareerGoal = async (id) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.delete(`/career-goals/${id}`);
  return response.data;
};

// Achievements
export const getMyAchievements = async () => {
  const userId = getUserId();
  if (!networkStatus.isOnline()) {
    return await studentStore.getAchievements(userId);
  }

  try {
    const response = await api.get('/achievements/me');
    if (Array.isArray(response.data)) {
      await studentStore.saveAchievements(response.data, userId);
    }
    return response.data;
  } catch {
    return await studentStore.getAchievements(userId);
  }
};

export const createAchievement = async (data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.post('/achievements', data);
  return response.data;
};

export const updateAchievement = async (id, data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.put(`/achievements/${id}`, data);
  return response.data;
};

export const deleteAchievement = async (id) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.delete(`/achievements/${id}`);
  return response.data;
};

// Support Requests
export const getSupportRequests = async (status = '') => {
  const url = status ? `/support-requests/me?status=${encodeURIComponent(status)}` : '/support-requests/me';
  const response = await api.get(url);
  return response.data;
};

export const getSupportRequestById = async (id) => {
  const response = await api.get(`/support-requests/me/${id}`);
  return response.data;
};

export const createSupportRequest = async (data) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.post('/support-requests', data);
  return response.data;
};

// Notifications
export const getNotifications = async () => {
  const userId = getUserId();
  if (!networkStatus.isOnline()) {
    return await studentStore.getNotifications(userId);
  }

  try {
    const response = await api.get('/notifications');
    const data = Array.isArray(response.data) ? response.data : [];
    await studentStore.saveNotifications(data, userId);
    return data;
  } catch (error) {
    if (error.response && (error.response.status === 404 || error.response.status === 400)) {
      return [];
    }
    return await studentStore.getNotifications(userId);
  }
};

export const getNotificationById = async (id) => {
  const response = await api.get(`/notifications/${id}`);
  return response.data;
};

export const markNotificationRead = async (id) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.put(`/notifications/${id}/read`);
  return response.data;
};

export const markNotificationAsRead = markNotificationRead;

export const deleteNotification = async (id) => {
  if (!networkStatus.isOnline()) {
    throw new Error('This action requires an internet connection.');
  }
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};
