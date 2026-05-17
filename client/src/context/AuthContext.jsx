/**
 * AuthContext.jsx — Global authentication state
 * Provides user data, JWT token, login, and logout to the entire app.
 */

import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // True during initial hydration

  // Hydrate auth state from localStorage on app load
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('skinscan_token');
      const storedUser = localStorage.getItem('skinscan_user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.error('Failed to restore auth state:', err);
      localStorage.removeItem('skinscan_token');
      localStorage.removeItem('skinscan_user');
    } finally {
      setLoading(false);
    }
  }, []);

  /** Called after successful login or register */
  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('skinscan_token', jwtToken);
    localStorage.setItem('skinscan_user', JSON.stringify(userData));
  };

  /** Clear auth state and redirect to login */
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('skinscan_token');
    localStorage.removeItem('skinscan_user');
  };

  const value = { user, token, loading, login, logout, isAuthenticated: !!token };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/** Custom hook for consuming auth context */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
