import React from 'react';
import { LayoutDashboard, Wrench, MapPin, Building2, Bot } from 'lucide-react';

export const MobileBottomNav = ({ activeTab, setActiveTab, onToggleAiBot, canViewCustomers = false }) => {
  const items = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'map', label: 'SL Map', icon: MapPin },
    { id: 'customers', label: 'Clients', icon: Building2 }
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0b0f1d]/95 backdrop-blur-xl border-t border-purple-500/25 px-2 py-1.5 flex items-center justify-around no-print">
      {items.filter((item) => item.id !== 'customers' || canViewCustomers).map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-semibold transition-all ${
              active ? 'text-cyan-400 bg-purple-500/15' : 'text-slate-400'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
      <button
        onClick={onToggleAiBot}
        className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-semibold text-purple-300"
      >
        <Bot className="w-4 h-4 text-cyan-400" />
        <span>AI Bot</span>
      </button>
    </nav>
  );
};