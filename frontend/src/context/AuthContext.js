import React, { createContext, useContext, useState, useCallback } from 'react';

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

const DEFAULT_USER = {
  id: 1,
  username: 'admin',
  full_name: 'System Administrator',
  email: 'admin@jrc.com',
  role: 'admin',
};

export const AuthProvider = ({ children }) => {
  const [user] = useState(DEFAULT_USER);
  const [loading] = useState(false);
  const [error] = useState('');

  const login = useCallback(async () => {
    return { success: true };
  }, []);

  const logout = useCallback(() => {}, []);

  const isAuthenticated = true;
  const roleLabel = ROLE_LABELS[user.role] || user.role;

  const can = useCallback((permission) => {
    const { role } = user;
    const perms = {
      'manage_vendors':        ['admin', 'purchase_manager'],
      'create_pr':             ['admin', 'purchase_manager'],
      'create_po':             ['admin', 'purchase_manager'],
      'update_warehouse':      ['admin', 'warehouse_manager'],
      'manage_payments':       ['admin', 'accounts_manager'],
      'view_ledger':           ['admin', 'purchase_manager', 'accounts_manager'],
      'manage_vendor_mapping': ['admin', 'purchase_manager'],
      'view_dashboard':        ['admin', 'purchase_manager', 'warehouse_manager', 'accounts_manager'],
      'view_pr':               ['admin', 'purchase_manager', 'warehouse_manager', 'accounts_manager'],
      'edit_pr':               ['admin', 'purchase_manager'],
      'approve_pr':            ['admin', 'purchase_manager'],
      'view_purchase_orders':  ['admin', 'purchase_manager', 'warehouse_manager', 'accounts_manager'],
      'edit_po':               ['admin', 'purchase_manager'],
      'send_po':               ['admin', 'purchase_manager'],
      'view_products':         ['admin', 'purchase_manager', 'warehouse_manager', 'accounts_manager'],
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
