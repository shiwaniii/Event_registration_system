import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem('token');
    if (!t) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((r) => setUser(r.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { token, user } = await api.login(email, password);
    localStorage.setItem('token', token);
    setUser(user);
    return user;
  };
  const signup = async (name, email, password) => {
    const { token, user } = await api.signup(name, email, password);
    localStorage.setItem('token', token);
    setUser(user);
    return user;
  };
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };
  const refresh = async () => {
    const r = await api.me();
    setUser(r.user);
  };

  return (
    <AuthCtx.Provider
      value={{ user, loading, login, signup, logout, refresh, setUser }}
    >
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
