import React, { useState, useMemo } from 'react';
import { Download, Plus, Trash2, Edit3, Calendar, Filter, Wrench } from 'lucide-react';
import * as XLSX from 'xlsx';
import { ANALYZER_MODELS } from '../lib/analyzerCatalog';
import { ALL_SRI_LANKA_DISTRICTS } from '../lib/sriLankaDistricts';
import { getServiceUrgency } from '../lib/serviceStore';

export const ServiceRegistryView = ({
  serviceRecords = [],
  searchTerm = '',
  user,
  onOpenNewService,
  onEditRecord,
  onDeleteRecord,
  onAuditExport
}) => {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modelFilter, setModelFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');

  const counts = useMemo(() => {
    const c = { ALL: serviceRecords.length, OVERDUE: 0, DUE_SOON: 0, PARTS: 0, HEALTHY: 0 };
    for (const r of serviceRecords) {
      const u = getServiceUrgency(r);
      if (c[u.code] !== undefined) c[u.code]++;
    }
    return c;
  }, [serviceRecords]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return serviceRecords.filter((r) => {
      const urg = getServiceUrgency(r);
      if (statusFilter === 'OVERDUE' && urg.code !== 'OVERDUE') return false;
      if (statusFilter === 'DUE_SOON' && urg.code !== 'DUE_SOON') return false;
      if (statusFilter === 'PARTS' && urg.code !== 'PARTS') return false;
      if (statusFilter === 'HEALTHY' && urg.code !== 'HEALTHY') return false;
      if (modelFilter !== 'ALL' && r.modelType !== modelFilter) return false;
      if (districtFilter !== 'ALL' && r.district !== districtFilter) return false;
      if (!q) return true;
      return (
        (r.serviceNumber || '').toLowerCase().includes(q) ||
        (r.customerName || '').toLowerCase().includes(q) ||
        (r.modelType || '').toLowerCase().includes(q) ||
        (r.district || '').toLowerCase().includes(q) ||
        (r.serialNumber || '').toLowerCase().includes(q) ||
        (r.engineerName || '').toLowerCase().includes(q)
      );
    });
  }, [serviceRecords, searchTerm, statusFilter, modelFilter, districtFilter]);

  const handleExportExcel = () => {
    if (!user?.permissions?.canExport) return;
    const rows = filtered.map((r) => ({
      'Service Number': r.serviceNumber,
      'Customer Name': r.customerName,
      'District': r.district,
      'Model Type': r.modelType,
      'Serial Number': r.serialNumber,
      'Service Type': r.serviceType,
      'Service Date': r.serviceDate,
      'Next Service Date': r.nextServiceDate,
      'Cycle (Days)': r.intervalDays,
      'Engineer': r.engineerName,
      'Status': r.status,
      'Parts Replaced': r.partsReplaced,
      'Notes': r.notes
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Service_Registry');
    XLSX.writeFile(wb, `DU_Works_Mediccon_Services_${new Date().toISOString().slice(0, 10)}.xlsx`);
    onAuditExport?.(filtered.length);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyan-400" />
            Service Engineering Registry
          </h1>
          <p className="text-xs text-slate-400">
            Showing {filtered.length} of {serviceRecords.length} service logs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user?.permissions?.canExport && (
            <button
              onClick={handleExportExcel}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-emerald-500/50 text-xs font-semibold text-emerald-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Export Excel
            </button>
          )}
          {user?.permissions?.canEdit && (
            <button
              onClick={onOpenNewService}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-semibold text-white flex items-center gap-1.5 shadow-lg shadow-purple-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Log Service
            </button>
          )}
        </div>
      </div>

      {/* Quick Urgency Pill Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ALL', label: 'All Logs', color: 'border-slate-700 text-slate-200' },
          { id: 'OVERDUE', label: 'Overdue', color: 'border-rose-500/40 text-rose-300' },
          { id: 'DUE_SOON', label: 'Due Soon (14d)', color: 'border-amber-500/40 text-amber-300' },
          { id: 'PARTS', label: 'Parts Pending', color: 'border-purple-500/40 text-purple-300' },
          { id: 'HEALTHY', label: 'Healthy', color: 'border-emerald-500/40 text-emerald-300' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
              statusFilter === tab.id
                ? 'bg-purple-600/25 border-purple-400 text-white shadow-sm'
                : 'bg-[#0b0f1d]/80 ' + tab.color + ' hover:bg-slate-900'
            }`}>
            <span>{tab.label}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-slate-900/90 text-[10px] font-bold">{counts[tab.id]}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="p-3.5 rounded-2xl border border-purple-500/20 bg-[#0b0f1d]/90 flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-purple-400" /> Filters:
        </span>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
        >
          <option value="ALL">All Urgency States</option>
          <option value="OVERDUE">Overdue Only</option>
          <option value="DUE_SOON">Due Within 14 Days</option>
          <option value="PARTS">Parts Pending</option>
          <option value="HEALTHY">Healthy (&gt; 14d)</option>
        </select>

        <select
          value={modelFilter}
          onChange={(e) => setModelFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
        >
          <option value="ALL">All Analyzer Models</option>
          {ANALYZER_MODELS.map((m) => (
            <option key={m.id} value={m.name}>{m.name}</option>
          ))}
        </select>

        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
        >
          <option value="ALL">All 25 Districts</option>
          {ALL_SRI_LANKA_DISTRICTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-purple-500/20 bg-[#0b0f1d]/90 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-4">Service #</th>
                <th className="py-3.5 px-4">Customer Facility</th>
                <th className="py-3.5 px-4">Model Type</th>
                <th className="py-3.5 px-4">Service Date</th>
                <th className="py-3.5 px-4">Next Service Date</th>
                <th className="py-3.5 px-4">Engineer</th>
                <th className="py-3.5 px-4">SLA Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {filtered.length === 0 ? (<tr><td colSpan={8} className="py-12 text-center text-sm text-slate-400">No service logs recorded yet. Click <strong className="text-white">+ Log Service</strong> to add a real service entry.</td></tr>) : filtered.map((r) => {
                const urg = getServiceUrgency(r);
                return (
                  <tr key={r.id} className="hover:bg-purple-500/5 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-400">{r.serviceNumber}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{r.customerName}</div>
                      <div className="text-[11px] text-slate-400">{r.district} • {r.serialNumber}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-purple-200">{r.modelType}</td>
                    <td className="py-3.5 px-4 text-slate-300">{r.serviceDate}</td>
                    <td className="py-3.5 px-4 font-semibold text-white">{r.nextServiceDate}</td>
                    <td className="py-3.5 px-4 text-slate-300">{r.engineerName}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold border inline-block"
                        style={{
                          backgroundColor: `${urg.color}20`,
                          color: urg.color,
                          borderColor: `${urg.color}50`
                        }}
                      >
                        {urg.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onEditRecord(r)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-purple-600/30 text-slate-200 cursor-pointer"
                          title="View / Edit Job Card"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {user?.permissions?.canDelete && (
                          <button
                            onClick={() => onDeleteRecord(r.id)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/25 text-rose-400 cursor-pointer"
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Field Cards */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (<tr><td colSpan={8} className="py-12 text-center text-sm text-slate-400">No service logs recorded yet. Click <strong className="text-white">+ Log Service</strong> to add a real service entry.</td></tr>) : filtered.map((r) => {
          const urg = getServiceUrgency(r);
          return (
            <div
              key={r.id}
              onClick={() => onEditRecord(r)}
              className="p-4 rounded-2xl border border-purple-500/25 bg-[#0b0f1d]/95 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-cyan-400">{r.serviceNumber}</span>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border"
                  style={{
                    backgroundColor: `${urg.color}20`,
                    color: urg.color,
                    borderColor: `${urg.color}50`
                  }}
                >
                  {urg.label}
                </span>
              </div>
              <div className="font-semibold text-sm text-white">{r.customerName}</div>
              <div className="text-xs text-purple-300 font-medium">{r.modelType} • {r.district}</div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Serviced: {r.serviceDate}</span>
                <span className="text-emerald-300 font-semibold">Next: {r.nextServiceDate}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};