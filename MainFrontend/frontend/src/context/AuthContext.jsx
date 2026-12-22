import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import authService, { AUTH_CHANGED_EVENT } from '../services/authService.js';
import { getRoleMeta } from '../utils/constants.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSessionAccount());
  const [initializing, setInitializing] = useState(false);

  const refresh = useCallback(() => {
    setUser(authService.getSessionAccount());
  }, []);

  useEffect(() => {
    const onChange = () => refresh();
    window.addEventListener(AUTH_CHANGED_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, [refresh]);

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const register = useCallback(async (payload) => {
    const account = await authService.register(payload);
    return account;
  }, []);

  const updateProfile = useCallback(
    async (patch) => {
      if (!user) throw new Error('You must be signed in.');
      const updated = await authService.updateProfile(user.id, patch);
      refresh();
      return updated;
    },
    [user, refresh]
  );

  const changePassword = useCallback(
    async (payload) => {
      if (!user) throw new Error('You must be signed in.');
      return authService.changePassword(user.id, payload);
    },
    [user]
  );

  const value = useMemo(() => {
    const roleMeta = user ? getRoleMeta(user.role) : null;
    return {
      user,
      roleMeta,
      isAuthenticated: Boolean(user),
      initializing,
      login,
      logout,
      register,
      updateProfile,
      changePassword,
      refresh,
      setInitializing,
    };
  }, [user, initializing, login, logout, register, updateProfile, changePassword, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be used inside AuthProvider.');
  return context;
};
