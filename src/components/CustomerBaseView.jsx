import React, { useState, useMemo } from 'react';
import { Building2, MapPin, Phone, Mail, Wrench, Navigation, Shield } from 'lucide-react';
import { ALL_SRI_LANKA_DISTRICTS } from '../lib/sriLankaDistricts';
import { maskPhone, maskEmail, maskTin, maskAddress } from '../lib/security';

export const CustomerBaseView = ({
  customers = [],
  serviceRecords = [],
  searchTerm = '',
  privacyMode = false,
  user,
  onLogServiceForCustomer,
  onLocateOnMap
}) => {
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 24;

  const serviceCountByCustomer = useMemo(() => {
    const map = new Map();
    for (const r of serviceRecords) {
      map.set(r.customerId, (map.get(r.customerId) || 0) + 1);
    }
    return map;
  }, [serviceRecords]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return customers.filter((c) => {
      if (districtFilter !== 'ALL' && c.district !== districtFilter) return false;
      if (sectorFilter !== 'ALL' && c.sectorCategory !== sectorFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
      );
    });
  }, [customers, searchTerm, districtFilter, sectorFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const effectiveMask = privacyMode || !user?.permissions?.canUnmaskPII;

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-purple-400" />
            Mediccon LIS Customer Base ({filtered.length} Facilities)
          </h1>
          <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
            {effectiveMask && <Shield className="w-3.5 h-3.5 text-emerald-400" />}
            {effectiveMask ? 'Privacy Shield Active — Contact & TIN PII masked' : 'Authorized Full Directory Access'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={districtFilter}
            onChange={(e) => { setDistrictFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            <option value="ALL">All 25 Districts</option>
            {ALL_SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>

          <select
            value={sectorFilter}
            onChange={(e) => { setSectorFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            <option value="ALL">All Sectors (Private & Gov)</option>
            <option value="Private">Private</option>
            <option value="Government">Government</option>
          </select>
        </div>
      </div>

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {paged.map((c) => {
          const srvCount = serviceCountByCustomer.get(c.id) || 0;
          return (
            <div
              key={c.id}
              className="p-4 rounded-2xl border border-purple-500/20 bg-[#0b0f1d]/90 hover:border-cyan-500/40 transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase mb-1 ${
                      c.sectorCategory === 'Government'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    }`}>
                      {c.sectorCategory} • {c.facilityType}
                    </span>
                    <h3 className="text-sm font-bold text-white leading-snug">{c.name}</h3>
                  </div>
                  {srvCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold shrink-0">
                      {srvCount} Logs
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-400 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                  <span>{c.district} — {maskAddress(c.address, effectiveMask)}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-300">
                  <div className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span className="truncate">{maskPhone(c.phone, effectiveMask)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3 text-cyan-400 shrink-0" />
                    <span className="truncate">{maskEmail(c.email, effectiveMask)}</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span>Rep: <strong className="text-slate-200">{c.salesRep}</strong></span>
                  <span>TIN: <span className="font-mono">{maskTin(c.tinNumber, effectiveMask)}</span></span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                <button
                  onClick={() => onLocateOnMap(c)}
                  className="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" /> Map
                </button>
                {user?.permissions?.canEdit && (
                  <button
                    onClick={() => onLogServiceForCustomer(c)}
                    className="flex-1 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/40 text-xs font-semibold text-purple-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" /> Log Service
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs disabled:opacity-40 cursor-pointer"
          >
            Prev
          </button>
          <span className="text-xs text-slate-400">Page {page} of {totalPages}</span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};