import React, { useMemo } from 'react';
import {
  Activity, AlertTriangle, CalendarClock, CheckCircle2, Building2, Wrench, MapPin, ArrowRight, ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getServiceUrgency, getDaysUntilService } from '../lib/serviceStore';

export const DashboardView = ({
  customers = [],
  serviceRecords = [],
  onOpenNewService,
  onNavigate,
  onSelectRecord
}) => {
  const stats = useMemo(() => {
    let overdue = 0;
    let dueSoon = 0;
    let partsPending = 0;
    let healthy = 0;
    const modelCounts = {};
    const districtCounts = {};

    for (const r of serviceRecords) {
      const u = getServiceUrgency(r);
      if (u.code === 'OVERDUE') overdue++;
      else if (u.code === 'DUE_SOON') dueSoon++;
      else if (u.code === 'PARTS') partsPending++;
      else healthy++;

      modelCounts[r.modelType] = (modelCounts[r.modelType] || 0) + 1;
      districtCounts[r.district] = (districtCounts[r.district] || 0) + 1;
    }

    const totalSrv = serviceRecords.length || 1;
    const slaRate = Math.round(((totalSrv - overdue) / totalSrv) * 100);

    const urgentQueue = [...serviceRecords]
      .map((r) => ({ ...r, urgency: getServiceUrgency(r), days: getDaysUntilService(r.nextServiceDate) }))
      .filter((r) => r.urgency.code === 'OVERDUE' || r.urgency.code === 'DUE_SOON' || r.urgency.code === 'PARTS')
      .sort((a, b) => b.urgency.score - a.urgency.score)
      .slice(0, 6);

    const topModels = Object.entries(modelCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const topDistricts = Object.entries(districtCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return { overdue, dueSoon, partsPending, healthy, slaRate, urgentQueue, topModels, topDistricts };
  }, [serviceRecords]);

  const kpis = [
    {
      label: 'Mediccon Customer Base',
      value: customers.length,
      sub: 'All 25 Sri Lanka Districts',
      icon: Building2,
      color: 'from-purple-500/20 to-indigo-500/10 border-purple-500/30 text-purple-300',
      onClick: () => onNavigate('services')
    },
    {
      label: 'Overdue Services',
      value: stats.overdue,
      sub: 'Immediate Engineer Dispatch',
      icon: AlertTriangle,
      color: 'from-rose-500/20 to-orange-500/10 border-rose-500/35 text-rose-300',
      onClick: () => onNavigate('services')
    },
    {
      label: 'Due Within 14 Days',
      value: stats.dueSoon,
      sub: 'Upcoming PM Schedule',
      icon: CalendarClock,
      color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/35 text-amber-300',
      onClick: () => onNavigate('services')
    },
    {
      label: 'Fleet SLA Compliance',
      value: `${stats.slaRate}%`,
      sub: `${stats.healthy} Healthy • ${stats.partsPending} Parts Pending`,
      icon: CheckCircle2,
      color: 'from-emerald-500/20 to-cyan-500/10 border-emerald-500/35 text-emerald-300',
      onClick: () => onNavigate('map')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl border border-purple-500/25 bg-gradient-to-r from-[#13102a] via-[#0f172a] to-[#0b1f2e] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-xs font-semibold text-purple-300 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            DU Works Field Service Command • Zero-Trust Encrypted
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Mediccon Engineering Operations
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Track service numbers, analyzer models, PM schedules, and AI-optimized Sri Lanka field routes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => onNavigate('map')}
            className="px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-cyan-500/35 text-cyan-300 text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            Open Sri Lanka AI Map
          </button>
          <button
            onClick={onOpenNewService}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-purple-600/25 cursor-pointer"
          >
            <Wrench className="w-4 h-4" />
            + New Service Entry
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k, idx) => {
          const Icon = k.icon;
          return (
            <motion.button
              key={k.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={k.onClick}
              className={`text-left p-5 rounded-2xl border bg-gradient-to-br ${k.color} backdrop-blur-md hover:scale-[1.01] transition-transform cursor-pointer`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-85">{k.label}</span>
                <Icon className="w-5 h-5 opacity-90" />
              </div>
              <div className="text-3xl font-extrabold text-white">{k.value}</div>
              <div className="text-xs opacity-75 mt-1">{k.sub}</div>
            </motion.button>
          );
        })}
      </div>

      {/* Main Grid: Urgent Queue + Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Urgent Queue */}
        <div className="lg:col-span-2 rounded-2xl border border-purple-500/20 bg-[#0b0f1d]/90 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-400" />
              Priority Dispatch Queue (Overdue & Due Soon)
            </h2>
            <button
              onClick={() => onNavigate('services')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {stats.urgentQueue.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">All scheduled services are currently healthy!</div>
            ) : (
              stats.urgentQueue.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectRecord(item)}
                  className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:border-purple-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-cyan-400">{item.serviceNumber}</span>
                      <span className="text-sm font-semibold text-white">{item.customerName}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {item.modelType} • {item.district} • Next Service: <span className="text-slate-200 font-medium">{item.nextServiceDate}</span>
                    </div>
                  </div>
                  <span
                    className="self-start sm:self-center px-2.5 py-1 rounded-full text-[11px] font-bold border"
                    style={{
                      backgroundColor: `${item.urgency.color}20`,
                      color: item.urgency.color,
                      borderColor: `${item.urgency.color}50`
                    }}
                  >
                    {item.urgency.label}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Fleet Model & District Breakdown */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-purple-500/20 bg-[#0b0f1d]/90 p-5">
            <h3 className="text-sm font-bold text-white mb-3">Active Analyzer Models</h3>
            <div className="space-y-2.5">
              {stats.topModels.map(([model, count]) => (
                <div key={model} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium">{model}</span>
                    <span className="text-cyan-400 font-bold">{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full"
                      style={{ width: `${Math.min(100, (count / (serviceRecords.length || 1)) * 220)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/20 bg-[#0b0f1d]/90 p-5">
            <h3 className="text-sm font-bold text-white mb-3">Top Service Districts</h3>
            <div className="flex flex-wrap gap-2">
              {stats.topDistricts.map(([dist, count]) => (
                <span
                  key={dist}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center gap-1.5"
                >
                  <MapPin className="w-3 h-3 text-purple-400" />
                  {dist}
                  <strong className="text-cyan-400">{count}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};