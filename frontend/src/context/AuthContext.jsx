import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  API_BASE_URL,
  TOKEN_STORAGE_KEY,
  authApi,
  extractApiError,
  setUnauthorizedHandler,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const loadCurrentUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const response = await authApi.getMe();
      setUser(response.data);
      setAuthError(null);
      return response.data;
    } catch (err) {
      const parsed = extractApiError(err);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
      setAuthError({
        status: parsed.status || 401,
        title: parsed.error || 'Unauthorized',
        message: parsed.message,
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      setUser(null);
      setAuthError({
        status: 401,
        title: 'Session Expired / Unauthorized',
        message: message || 'Your session expired or token is invalid. Please sign in again.',
      });
    });

    loadCurrentUser();

    return () => setUnauthorizedHandler(null);
  }, [loadCurrentUser]);

  const loginWithGoogle = useCallback(() => {
    setAuthError(null);
    window.location.href = `${API_BASE_URL}/oauth2/authorization/google`;
  }, []);

  const completeOAuthWithToken = useCallback(
    async (token) => {
      setLoading(true);
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      return loadCurrentUser();
    },
    [loadCurrentUser]
  );

  const setOAuthFailure = useCallback((status, message) => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    setLoading(false);
    setAuthError({
      status: Number(status) || 403,
      title: Number(status) === 403 ? '403 Forbidden' : 'Authentication Failed',
      message: message || 'Google authentication failed.',
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem(TOKEN_STORAGE_KEY)) {
        await authApi.logout();
      }
    } catch {
      // Ignore network errors on stateless logout
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
      setAuthError(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        clearAuthError,
        loginWithGoogle,
        completeOAuthWithToken,
        setOAuthFailure,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
