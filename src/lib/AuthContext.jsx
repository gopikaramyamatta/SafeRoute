import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const current = await base44.auth.me();
    setUser(current);
    return current;
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const login = async (email, password) => {
    const loggedIn = await base44.auth.login({ email, password });
    setUser(loggedIn);
    return loggedIn;
  };

  const register = async (name, email, password) => {
    const created = await base44.auth.register({ name, email, password });
    setUser(created);
    return created;
  };

  const logout = () => {
    base44.auth.logout('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
