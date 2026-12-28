import React, { useState, useEffect } from 'react';
import {
  Search, Shield, ShieldAlert, Lock, Bot, Moon, Sun, Plus, Menu
} from 'lucide-react';

export const Header = ({
  searchTerm,
  setSearchTerm,
  privacyMode,
  setPrivacyMode,
  isDarkMode,
  setIsDarkMode,
  user,
  onLockSession,
  onOpenNewService,
  onToggleAiBot,
  onToggleMobileMenu
}) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className={`sticky top-0 z-30 border-b backdrop-blur-xl px-4 lg:px-6 py-3 flex items-center justify-between gap-3 transition-colors no-print ${
      isDarkMode
        ? 'bg-[#0b0f1d]/90 border-purple-500/20 text-slate-100'
        : 'bg-white/90 border-slate-200 text-slate-900'
    }`}>
      {/* Left: Mobile Menu + Search */}
      <div className="flex items-center gap-2.5 flex-1 max-w-md">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-xl border border-slate-700/50 hover:bg-purple-500/15"
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Service #, Customer, Model, District..."
            className={`w-full pl-10 pr-4 py-2 rounded-xl text-sm border focus:outline-none focus:border-purple-500 transition-all ${
              isDarkMode
                ? 'bg-slate-900/80 border-slate-700/80 text-white placeholder-slate-400'
                : 'bg-slate-100 border-slate-200 text-slate-900 placeholder-slate-500'
            }`}
          />
        </div>
      </div>

      {/* Right: Actions & Controls */}
      <div className="flex items-center gap-2">
        {/* Live SL Clock (Desktop) */}
        <div className="hidden xl:flex flex-col items-end mr-2 text-right">
          <span className="text-[11px] font-semibold text-cyan-400 tracking-wide">
            {time.toLocaleTimeString('en-LK', { hour12: true })} IST
          </span>
          <span className="text-[10px] text-slate-400">
            {time.toLocaleDateString('en-LK', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </div>

        {/* Privacy Shield Toggle */}
        <button
          onClick={() => setPrivacyMode(!privacyMode)}
          title={privacyMode ? 'Privacy Shield ON (PII Masked)' : 'Privacy Shield OFF'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            privacyMode
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
              : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:border-purple-500/40'
          }`}
        >
          {privacyMode ? <Shield className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4 text-amber-400" />}
          <span className="hidden sm:inline">{privacyMode ? 'Privacy ON' : 'Mask PII'}</span>
        </button>

        {/* AI Bot Trigger */}
        <button
          onClick={onToggleAiBot}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600/25 to-cyan-600/25 border border-purple-500/40 text-purple-200 hover:from-purple-600/40 hover:to-cyan-600/40 transition-all cursor-pointer"
        >
          <Bot className="w-4 h-4 text-cyan-400" />
          <span className="hidden sm:inline">DU-AI Bot</span>
        </button>

        {/* Quick Log Service */}
        {user?.permissions?.canEdit && (
          <button
            onClick={onOpenNewService}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-600/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">Log Service</span>
          </button>
        )}

        {/* Theme Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 rounded-xl border border-slate-700/60 hover:border-purple-500/50 transition-colors cursor-pointer"
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Session Lock */}
        <button
          onClick={onLockSession}
          className="p-2 rounded-xl border border-slate-700/60 hover:border-rose-500/50 text-slate-300 hover:text-rose-400 transition-colors cursor-pointer"
          title="Lock Session"
        >
          <Lock className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};