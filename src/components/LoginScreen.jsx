import React, { useState } from 'react';
import { ShieldCheck, Lock, User, Eye, EyeOff, KeyRound, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { authenticateCredentials } from '../lib/security';

export const LoginScreen = ({ onLogin, isLockScreen = false, lockedUser = null }) => {
  const [username, setUsername] = useState(lockedUser?.username || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const targetUser = isLockScreen && lockedUser ? lockedUser.username : username;
      const authed = await authenticateCredentials(targetUser, password);
      if (!authed) {
        setError('Invalid username or password. Please check your Mediccon credentials.');
        return;
      }
      onLogin(authed);
    } catch (err) { setError(err?.message || 'Authentication failed.'); } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070a14] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md rounded-2xl border border-purple-500/25 bg-[#0b0f1d]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-purple-950/40 relative z-10"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
            {isLockScreen ? <Lock className="w-6 h-6 text-white" /> : <ShieldCheck className="w-6 h-6 text-white" />}
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400">DU Works × Mediccon LIS</div>
            <h1 className="text-xl font-bold text-white">
              {isLockScreen ? 'Session Locked' : 'Service Engineer Sign In'}
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isLockScreen && lockedUser ? (
            <div className="p-3 rounded-xl border border-purple-500/30 bg-purple-500/10 text-sm">
              <div className="text-slate-400 text-xs">Locked Operator</div>
              <div className="font-semibold text-white">{lockedUser.displayName}</div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Username</label>
              <div className="relative">
                <User className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your Mediccon username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 focus:border-purple-500 focus:outline-none text-sm text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Password / PIN</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password or PIN"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 focus:border-purple-500 focus:outline-none text-sm text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? 'Verifying...' : isLockScreen ? 'Unlock Workspace' : 'Sign In to Command Center'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            SHA-256 Auth & Audit Trail
          </span>
          <span>© 2026 DU Works • All Rights Reserved</span>
        </div>
      </motion.div>
    </div>
  );
};