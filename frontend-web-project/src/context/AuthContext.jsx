import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode !== null ? savedMode === 'true' : true;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const userToken = localStorage.getItem('userToken');
    const adminToken = localStorage.getItem('adminToken');

    try {
      if (userToken) {
        api.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;
        const res = await api.get('/auth/me');
        setUser(res.data.user);
      } else if (adminToken) {
        api.defaults.headers.common['Authorization'] = `Bearer ${adminToken}`;
        const res = await api.get('/auth/me');
        setAdmin(res.data.user);
      }
    } catch (err) {
      localStorage.removeItem('userToken');
      localStorage.removeItem('adminToken');
      delete api.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user } = res.data;
    localStorage.removeItem('adminToken');
    localStorage.setItem('userToken', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);
    return res.data;
  };

  const adminLogin = async (email, password) => {
    const res = await api.post('/auth/admin-login', { email, password });
    const { token, admin } = res.data;
    localStorage.removeItem('userToken');
    localStorage.setItem('adminToken', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(null);
    setAdmin(admin);
    return res.data;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { token, user } = res.data;
    localStorage.removeItem('adminToken');
    localStorage.setItem('userToken', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('adminToken');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    setAdmin(null);
  };

  const updateUser = (updatedUser) => setUser(updatedUser);

  const value = {
    user, admin, loading, darkMode,
    login, adminLogin, register, logout, updateUser,
    toggleDarkMode: () => setDarkMode(prev => !prev),
    isAuthenticated: !!user,
    isAdmin: !!localStorage.getItem('adminToken')
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
