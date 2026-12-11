import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('estatehub_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('estatehub_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('estatehub_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('estatehub_token');
        localStorage.removeItem('estatehub_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (token, nextUser) => {
    localStorage.setItem('estatehub_token', token);
    localStorage.setItem('estatehub_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const googleAuth = async (payload) => {
    const res = await api.post('/auth/google', payload);
    saveSession(res.data.token, res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('estatehub_token');
    localStorage.removeItem('estatehub_user');
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const res = await api.put('/auth/profile', payload);
    setUser(res.data.user);
    localStorage.setItem('estatehub_user', JSON.stringify(res.data.user));
    return res.data.user;
  };

  const toggleFavorite = async (propertyId) => {
    if (!user) return null;
    const res = await api.post(`/auth/favorites/${propertyId}`);
    setUser(res.data.user);
    localStorage.setItem('estatehub_user', JSON.stringify(res.data.user));
    return res.data.favorites;
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, googleAuth, logout, updateProfile, toggleFavorite }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
