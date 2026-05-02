import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeSlash, ShoppingCart, Lock, User, Buildings } from '@phosphor-icons/react';

const DEMO_ACCOUNTS = [
  { label: 'Admin',             username: 'admin',     password: 'admin123',     color: '#2563eb', role: 'Full Access' },
  { label: 'Purchase Manager',  username: 'purchase',  password: 'purchase123',  color: '#7c3aed', role: 'Purchase Ops' },
  { label: 'Warehouse Manager', username: 'warehouse', password: 'warehouse123', color: '#0891b2', role: 'Warehouse' },
  { label: 'Accounts Manager',  username: 'accounts',  password: 'accounts123',  color: '#059669', role: 'Finance' },
];

export const Login = () => {
  const { login, isAuthenticated, loading, error } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [localErr, setLocalErr] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setLocalErr('');
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      setLocalErr('Please enter username and password');
      return;
    }
    const result = await login(form.username.trim(), form.password);
    if (result.success) navigate('/dashboard', { replace: true });
  };

  const fillDemo = (acc) => {
    setForm({ username: acc.username, password: acc.password });
    setLocalErr('');
  };

  const displayError = localErr || error;

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)' }}>
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center">
            <ShoppingCart size={22} weight="bold" />
          </div>
          <div>
            <p className="font-bold text-lg leading-none">ProcureSync</p>
            <p className="text-xs text-blue-300">by JRC Software</p>
          </div>
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-snug mb-4">
            Streamline Your<br />
            <span className="text-blue-400">Procurement Process</span>
          </h1>
          <p className="text-slate-300 text-lg max-w-md">
            End-to-end purchase management — from requests to payments, all in one place.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {[
              { icon:'📋', label:'Purchase Requests' },
              { icon:'📄', label:'Purchase Orders' },
              { icon:'🏭', label:'Warehouse Management' },
              { icon:'💰', label:'Accounts & Ledger' },
            ].map(f => (
              <div key={f.label} className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2 text-sm">
                <span>{f.icon}</span>
                <span className="text-slate-200">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-slate-500 text-xs">© 2024 JRC Software. All rights reserved.</p>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-9 h-9 rounded-xl bg-blue-500 flex items-center justify-center">
              <ShoppingCart size={20} weight="bold" className="text-white" />
            </div>
            <span className="font-bold text-xl text-white">ProcureSync</span>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
              <p className="text-slate-500 text-sm mt-1">Sign in to your account to continue</p>
            </div>

            {displayError && (
              <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
                <span>⚠️</span> {displayError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Enter username"
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    name="password"
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeSlash size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all"
                style={{ background: loading ? '#94a3b8' : 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)', cursor: loading ? 'not-allowed' : 'pointer' }}
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            {/* Demo Accounts */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Buildings size={14} /> Demo Accounts
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.username}
                    onClick={() => fillDemo(acc)}
                    className="text-left p-2.5 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all group"
                  >
                    <div className="flex items-center gap-1.5">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: acc.color }}
                      />
                      <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-700">{acc.label}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 pl-3.5">{acc.username}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
