import { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { AuthContext } from './authContextValue';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('stocksmart_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('stocksmart_token'));
  const [verifying, setVerifying] = useState(() => Boolean(localStorage.getItem('stocksmart_token')));

  const saveSession = useCallback((nextUser, nextToken) => {
    localStorage.setItem('stocksmart_token', nextToken);
    localStorage.setItem('stocksmart_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    setVerifying(false);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('stocksmart_token');
    localStorage.removeItem('stocksmart_user');
    setToken(null);
    setUser(null);
    setVerifying(false);
  }, []);

  useEffect(() => {
    let active = true;
    if (!token) {
      return undefined;
    }
    api
      .get('/auth/me')
      .then((res) => {
        if (!active) return;
        setUser(res.data.user);
        localStorage.setItem('stocksmart_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        if (!active) return;
        logout();
      })
      .finally(() => {
        if (active) setVerifying(false);
      });
    return () => {
      active = false;
    };
  }, [token, logout]);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    saveSession(res.data.user, res.data.token);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    saveSession(res.data.user, res.data.token);
    return res.data.user;
  };

  const loading = Boolean(token) && verifying;

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
