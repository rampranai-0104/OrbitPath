import React, { createContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { tokenStorage } from '../utils/tokenStorage';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [coordinator, setCoordinator] = useState(() => tokenStorage.getCoordinator());
  const [token, setToken] = useState(() => tokenStorage.getToken());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Logout handler declared before checkAuth
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      setToken(null);
      setUser(null);
      setCoordinator(null);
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
      const { user: currentUser, coordinator: currentCoordinator } = response.data;
      setUser(currentUser);
      setCoordinator(currentCoordinator);
      tokenStorage.setUser(currentUser);
      tokenStorage.setCoordinator(currentCoordinator);
    } catch (err) {
      console.warn('Auth check session expired:', err.message);
      await logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Login handler
  const login = async (email, password) => {
    setError(null);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: newToken, user: newUser, coordinator: newCoordinator } = response.data;

      if (newUser.role !== 'coordinator') {
        throw new Error('Access denied. This portal is strictly for educational coordinators.');
      }

      setToken(newToken);
      setUser(newUser);
      setCoordinator(newCoordinator);

      tokenStorage.setToken(newToken);
      tokenStorage.setUser(newUser);
      tokenStorage.setCoordinator(newCoordinator);

      return { success: true, user: newUser };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed. Please verify credentials.';
      setError(msg);
      throw new Error(msg, { cause: err });
    }
  };

  const isCoordinator = user?.role === 'coordinator';
  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        coordinator,
        token,
        loading,
        error,
        login,
        logout,
        isAuthenticated,
        isCoordinator,
        checkAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
