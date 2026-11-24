import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('smartpay_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('smartpay_token') || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      apiRequest('/api/v1/auth/me')
        .then(u => {
          setUser(u);
          localStorage.setItem('smartpay_user', JSON.stringify(u));
        })
        .catch(() => {
          logout();
        });
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setToken(res.access_token);
      setUser(res.user);
      localStorage.setItem('smartpay_token', res.access_token);
      localStorage.setItem('smartpay_user', JSON.stringify(res.user));
      return res.user;
    } finally {
      setLoading(false);
    }
  };

  const loginAs = async (role) => {
    const email = role === 'analyst' ? 'analyst@smartpay.com' : 'priya.sharma@example.com';
    return await login(email, 'Password123!');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('smartpay_token');
    localStorage.removeItem('smartpay_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      loginAs,
      logout,
      isAnalyst: user?.role === 'analyst' || user?.role === 'admin',
      isCustomer: user?.role === 'customer'
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
