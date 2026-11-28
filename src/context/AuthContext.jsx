import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStoredAuth, registerUnauthorizedHandler, setStoredAuth } from '../api/http';
import { userApi } from '../api/userApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredAuth());

  const logout = useCallback(() => {
    setStoredAuth(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      logout();
    });
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const data = await userApi.login({ email, password });
    setStoredAuth(data);
    setUser(data);
    return data;
  }, []);

  const updateSessionUser = useCallback((updatedUser) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedUser };
      setStoredAuth(merged);
      return merged;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user?.token),
      isAdmin: user?.role === 'ADMIN',
      login,
      logout,
      updateSessionUser,
    }),
    [user, login, logout, updateSessionUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
