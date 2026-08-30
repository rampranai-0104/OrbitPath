import React, { createContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { tokenStorage } from '../utils/tokenStorage';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [coordinator, setCoordinator] = useState(() => tokenStorage.getCoordinator());
  const [student, setStudent] = useState(() => tokenStorage.getStudent());
  const [token, setToken] = useState(() => tokenStorage.getToken());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Logout handler
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      setToken(null);
      setUser(null);
      setCoordinator(null);
      setStudent(null);
      tokenStorage.clearAll();
    }
  }, []);

  // Verify and fetch latest user info on mount
  const checkAuth = useCallback(async () => {
    const storedToken = tokenStorage.getToken();
    if (!storedToken) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/auth/me');
      const { user: currentUser, coordinator: currentCoordinator, student: currentStudent } = response.data;
      setUser(currentUser);
      tokenStorage.setUser(currentUser);

      if (currentUser.role === 'coordinator') {
        setCoordinator(currentCoordinator);
        tokenStorage.setCoordinator(currentCoordinator);
      } else if (currentUser.role === 'student') {
        setStudent(currentStudent);
        tokenStorage.setStudent(currentStudent);
      }
    } catch (err) {
      // If we are offline or it's a network error, DO NOT logout. 
      // Trust the cached credentials so the offline app can start.
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        console.info('[Auth] Offline mode detected, trusting cached credentials.');
      } else if (err.isAxiosError && err.code === 'ERR_NETWORK') {
        console.info('[Auth] Network error detected, trusting cached credentials.');
      } else if (err.response && err.response.status === 401) {
        console.warn('Auth check session expired:', err.message);
        await logout();
      } else {
        console.warn('Auth check failed:', err.message);
        // Do not force logout on unexpected 500s or timeouts to be safe offline
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Unified login handler supporting both (email, password) or (user, student, token)
  const login = async (arg1, arg2, arg3) => {
    setError(null);

    // If called with (user, student, token) directly from custom login form
    if (typeof arg1 === 'object' && arg3) {
      const newUser = arg1;
      const newStudent = arg2;
      const newToken = arg3;

      setUser(newUser);
      setStudent(newStudent);
      setToken(newToken);
      tokenStorage.setUser(newUser);
      tokenStorage.setStudent(newStudent);
      tokenStorage.setToken(newToken);
      return { success: true, user: newUser, role: newUser.role };
    }

    // Standard email & password login
    const email = arg1;
    const password = arg2;

    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: newToken, user: newUser, coordinator: newCoordinator, student: newStudent } = response.data;

      setToken(newToken);
      setUser(newUser);
      tokenStorage.setToken(newToken);
      tokenStorage.setUser(newUser);

      if (newUser.role === 'coordinator') {
        setCoordinator(newCoordinator);
        tokenStorage.setCoordinator(newCoordinator);
      } else if (newUser.role === 'student') {
        setStudent(newStudent);
        tokenStorage.setStudent(newStudent);
      }

      return { success: true, user: newUser, role: newUser.role };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed. Please verify credentials.';
      setError(msg);
      throw new Error(msg, { cause: err });
    }
  };

  const isCoordinator = user?.role === 'coordinator';
  const isStudent = user?.role === 'student';
  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        coordinator,
        student,
        token,
        loading,
        error,
        login,
        logout,
        isAuthenticated,
        isCoordinator,
        isStudent,
        checkAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
