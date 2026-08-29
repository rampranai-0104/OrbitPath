import api from './api';

// Student Profile
export const getStudentProfile = async () => {
  const response = await api.get('/students/me');
  return response.data;
};

export const updateStudentProfile = async (data) => {
  const response = await api.put('/students/me', data);
  return response.data;
};

export const getStudentData = async () => {
  const response = await api.get('/students/me/data');
  return response.data;
};

// Academic Records
export const getAcademicRecords = async () => {
  const response = await api.get('/academics/me');
  return response.data;
};

export const getAcademicRecordById = async (id) => {
  const response = await api.get(`/academics/me/${id}`);
  return response.data;
};

export const createAcademicRecord = async (data) => {
  const response = await api.post('/academics', data);
  return response.data;
};

export const updateAcademicRecord = async (id, data) => {
  const response = await api.put(`/academics/${id}`, data);
  return response.data;
};

// Skills
export const getAvailableSkills = async () => {
  const response = await api.get('/skills');
  return response.data;
};

export const getMySkills = async () => {
  const response = await api.get('/skills/me');
  return response.data;
};

export const addMySkill = async (data) => {
  const response = await api.post('/skills/me', data);
  return response.data;
};

export const updateMySkill = async (id, data) => {
  const response = await api.put(`/skills/me/${id}`, data);
  return response.data;
};

export const removeMySkill = async (id) => {
  const response = await api.delete(`/skills/me/${id}`);
  return response.data;
};

// Career Goals
export const getMyCareerGoals = async () => {
  const response = await api.get('/career-goals/me');
  return response.data;
};

export const createCareerGoal = async (data) => {
  const response = await api.post('/career-goals', data);
  return response.data;
};

export const updateCareerGoal = async (id, data) => {
  const response = await api.put(`/career-goals/${id}`, data);
  return response.data;
};

export const deleteCareerGoal = async (id) => {
  const response = await api.delete(`/career-goals/${id}`);
  return response.data;
};

// Achievements
export const getMyAchievements = async () => {
  const response = await api.get('/achievements/me');
  return response.data;
};

export const createAchievement = async (data) => {
  const response = await api.post('/achievements', data);
  return response.data;
};

export const updateAchievement = async (id, data) => {
  const response = await api.put(`/achievements/${id}`, data);
  return response.data;
};

export const deleteAchievement = async (id) => {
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
  const response = await api.post('/support-requests', data);
  return response.data;
};

// Notifications
export const getNotifications = async () => {
  try {
    const response = await api.get('/notifications');
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    if (error.response && (error.response.status === 404 || error.response.status === 400)) {
      return [];
    }
    throw error;
  }
};

export const getNotificationById = async (id) => {
  const response = await api.get(`/notifications/${id}`);
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await api.put(`/notifications/${id}/read`);
  return response.data;
};

export const markNotificationAsRead = markNotificationRead;

export const deleteNotification = async (id) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};

