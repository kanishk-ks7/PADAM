import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError, apiRequest } from '../services/api';
import { AuthContext } from './useAuth';

const TOKEN_STORAGE_KEY = 'padam_auth_token';

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readStoredToken());
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(readStoredToken()));

  const clearSession = useCallback(() => {
    writeStoredToken(null);
    setToken(null);
    setUser(null);
    setIsLoading(false);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = readStoredToken();
    if (!activeToken) {
      clearSession();
      return null;
    }

    try {
      const data = await apiRequest('/auth/me', { token: activeToken });
      setUser(data.user);
      setIsLoading(false);
      return data.user;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearSession();
      } else {
        setIsLoading(false);
      }
      return null;
    }
  }, [clearSession]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    let cancelled = false;

    apiRequest('/auth/me', { token })
      .then((data) => {
        if (!cancelled) {
          setUser(data.user);
          setIsLoading(false);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          if (error instanceof ApiError && error.status === 401) {
            clearSession();
          } else {
            setIsLoading(false);
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, clearSession]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === TOKEN_STORAGE_KEY) {
        if (!event.newValue) {
          setToken(null);
          setUser(null);
          setIsLoading(false);
        } else {
          setIsLoading(true);
          setToken(event.newValue);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const register = useCallback(async ({ username, email, password, confirmPassword }) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: { username, email, password, confirmPassword },
    });
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    writeStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setIsLoading(false);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      register,
      login,
      logout,
      refreshUser,
    }),
    [user, token, isLoading, register, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
