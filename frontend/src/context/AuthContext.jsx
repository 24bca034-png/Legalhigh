import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lh_user') || 'null');
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('lh_token');
    if (token && !user) {
      setLoading(true);
      api
        .get('/auth/me')
        .then((res) => {
          setUser(res.data.data);
          localStorage.setItem('lh_user', JSON.stringify(res.data.data));
        })
        .catch(() => {
          localStorage.removeItem('lh_token');
          localStorage.removeItem('lh_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    }
  }, [user]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('lh_token', res.data.data.token);
    localStorage.setItem('lh_user', JSON.stringify(res.data.data.user));
    setUser(res.data.data.user);
    return res.data.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('lh_token', res.data.data.token);
    localStorage.setItem('lh_user', JSON.stringify(res.data.data.user));
    setUser(res.data.data.user);
    return res.data.data.user;
  };

  const logout = () => {
    localStorage.removeItem('lh_token');
    localStorage.removeItem('lh_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
