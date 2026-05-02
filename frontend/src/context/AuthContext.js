import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

const ROLE_LABELS = {
  admin: 'Administrator',
  purchase_manager: 'Purchase Manager',
  warehouse_manager: 'Warehouse Manager',
  accounts_manager: 'Accounts Manager',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(() => {
    try { return JSON.parse(localStorage.getItem('erp_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const login = useCallback(async (username, password) => {
    setLoading(true);
    setError('');
    try {
      const res = await authAPI.login(username, password);
      const { token, user: u } = res.data;
      localStorage.setItem('erp_token', token);
      localStorage.setItem('erp_user', JSON.stringify(u));
      setUser(u);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('erp_token');
    localStorage.removeItem('erp_user');
    setUser(null);
  }, []);

  const isAuthenticated = !!user;
  const roleLabel = user ? (ROLE_LABELS[user.role] || user.role) : '';

  const can = useCallback((permission) => {
    if (!user) return false;
    const { role } = user;
    const perms = {
      'manage_vendors':         ['admin','purchase_manager'],
      'create_pr':              ['admin','purchase_manager'],
      'create_po':              ['admin','purchase_manager'],
      'update_warehouse':       ['admin','warehouse_manager'],
      'manage_payments':        ['admin','accounts_manager'],
      'view_ledger':            ['admin','purchase_manager','accounts_manager'],
      'manage_vendor_mapping':  ['admin','purchase_manager'],
    };
    return (perms[permission] || []).includes(role);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, isAuthenticated, roleLabel, can }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
