import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nutriscan_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('nutriscan_token'));
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem('nutriscan_token')));

  const persistSession = useCallback((authData) => {
    localStorage.setItem('nutriscan_token', authData.token);
    localStorage.setItem('nutriscan_user', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nutriscan_token');
    localStorage.removeItem('nutriscan_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await authService.me();
    localStorage.setItem('nutriscan_user', JSON.stringify(profile));
    setUser(profile);
    return profile;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function verifySession() {
      if (!token) {
        setInitializing(false);
        return;
      }
      try {
        const profile = await authService.me();
        if (!cancelled) {
          localStorage.setItem('nutriscan_user', JSON.stringify(profile));
          setUser(profile);
        }
      } catch {
        if (!cancelled) {
          logout();
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    }
    verifySession();
    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const login = async (email, password) => {
    const data = await authService.login({ email, password });
    persistSession(data);
    return data;
  };

  const signup = async (name, email, password) => {
    const data = await authService.signup({ name, email, password });
    persistSession(data);
    return data;
  };

  const updateUserState = (updatedProfile) => {
    localStorage.setItem('nutriscan_user', JSON.stringify(updatedProfile));
    setUser(updatedProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        initializing,
        login,
        signup,
        logout,
        refreshProfile,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
