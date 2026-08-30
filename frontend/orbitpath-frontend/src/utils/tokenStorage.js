// Token and Auth state storage utilities for OrbitPath (Coordinator & Student)

const TOKEN_KEY = 'orbitpath_token';
const USER_KEY = 'orbitpath_user';
const COORDINATOR_KEY = 'orbitpath_coordinator';
const STUDENT_KEY = 'orbitpath_student';

export const tokenStorage = {
  getToken: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setToken: (token) => {
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch (e) {
      console.error('Failed to set auth token:', e);
    }
  },

  removeToken: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(COORDINATOR_KEY);
      localStorage.removeItem(STUDENT_KEY);
    } catch (e) {
      console.error('Failed to remove auth token:', e);
    }
  },

  getUser: () => {
    try {
      const data = localStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setUser: (user) => {
    try {
      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_KEY);
      }
    } catch (e) {
      console.error('Failed to set user in storage:', e);
    }
  },

  getCoordinator: () => {
    try {
      const data = localStorage.getItem(COORDINATOR_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setCoordinator: (coordinator) => {
    try {
      if (coordinator) {
        localStorage.setItem(COORDINATOR_KEY, JSON.stringify(coordinator));
      } else {
        localStorage.removeItem(COORDINATOR_KEY);
      }
    } catch (e) {
      console.error('Failed to set coordinator in storage:', e);
    }
  },

  getStudent: () => {
    try {
      const data = localStorage.getItem(STUDENT_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setStudent: (student) => {
    try {
      if (student) {
        localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
      } else {
        localStorage.removeItem(STUDENT_KEY);
      }
    } catch (e) {
      console.error('Failed to set student in storage:', e);
    }
  },

  clearAll: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(COORDINATOR_KEY);
      localStorage.removeItem(STUDENT_KEY);
    } catch (e) {
      console.error('Failed to clear storage:', e);
    }
  }
};

export default tokenStorage;
