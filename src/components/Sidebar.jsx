import React from 'react';
import {
  LayoutDashboard, Wrench, Building2, MapPin, ShieldCheck, LogOut, Bot, Sparkles
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
  { id: 'services', label: 'Service Registry', icon: Wrench },
  { id: 'map', label: 'Sri Lanka AI Map', icon: MapPin },
  { id: 'customers', label: 'Mediccon Customers', icon: Building2 },
  { id: 'security', label: 'Security & Audit', icon: ShieldCheck }
];

export const Sidebar = ({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  onToggleAiBot,
  overdueCount = 0,
  customerCount = 0,
  isMobileOpen = false,
  onCloseMobile
}) => {
  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#0b0f1d] border-r border-purple-500/20 flex flex-col justify-between transition-transform duration-300 no-print ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div>
          {/* Brand */}
          <div className="p-5 border-b border-purple-500/15">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-600/30 font-black text-white text-sm">
                DU
              </div>
              <div>
                <div className="text-sm font-bold text-white tracking-tight flex items-center gap-1">
                  DU Works <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div className="text-[11px] text-purple-300/80 font-medium">Mediccon Service Portal</div>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="p-3 space-y-1">
            {NAV_ITEMS.filter((item) => item.id !== 'customers' || user?.permissions?.canViewFullCustomerBase).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    onCloseMobile?.();
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-purple-600/30 to-cyan-600/15 text-white border border-purple-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                    {item.label}
                  </span>
                  {item.id === 'services' && overdueCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                      {overdueCount}
                    </span>
                  )}
                  {item.id === 'customers' && customerCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-slate-800 text-slate-300">
                      {customerCount}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              onClick={() => {
                onToggleAiBot();
                onCloseMobile?.();
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-cyan-300 hover:bg-cyan-500/10 border border-cyan-500/20 mt-3 transition-all cursor-pointer"
            >
              <Bot className="w-4 h-4 text-cyan-400" />
              Ask DU-AI Copilot
            </button>
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-purple-500/15 bg-slate-950/40">
          <div className="mb-3">
            <div className="text-xs font-semibold text-white truncate">{user?.displayName}</div>
            <div className="text-[11px] text-purple-300/80">{user?.permissions?.label}</div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-rose-500/15 text-slate-300 hover:text-rose-300 border border-slate-800 hover:border-rose-500/30 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
          <div className="mt-3 pt-2 border-t border-slate-800/70 text-[10px] text-slate-500 text-center leading-tight">
            © 2026 DU Works (Dasuni Uththara)<br />All Rights Reserved
          </div>
        </div>
      </aside>
    </>
  );
};