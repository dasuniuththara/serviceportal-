import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin, Route, Compass, X, Wrench, ExternalLink, Layers, Sparkles, Navigation
} from 'lucide-react';
import {
  ALL_SRI_LANKA_DISTRICTS,
  getDefaultCoordsForDistrict,
  optimizeServiceRoute
} from '../lib/sriLankaDistricts';
import { getServiceUrgency } from '../lib/serviceStore';
import { maskPhone, maskAddress } from '../lib/security';

const MAP_THEMES = [
  {
    id: 'osm',
    name: 'OpenStreetMap (Reliable)',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors'
  },
  {
    id: 'google-streets',
    name: 'Google Roads / Sri Lanka',
    url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Maps'
  },
  {
    id: 'google-hybrid',
    name: 'Google Satellite Hybrid',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Maps'
  },
  {
    id: 'dark',
    name: 'DU Dark Command',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors'
  }
];

export const SriLankaMapView = ({
  customers = [],
  serviceRecords = [],
  privacyMode = false,
  user,
  focusedCustomer = null,
  onClearFocusedCustomer,
  onLogServiceForCustomer
}) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersLayer = useRef(null);
  const routeLayer = useRef(null);
  const tileLayer = useRef(null);

  const [themeId, setThemeId] = useState('google-streets');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState('ALL');
  const [routeHub, setRouteHub] = useState('Colombo');
  const [routeStopsCount, setRouteStopsCount] = useState(5);
  const [activeRoute, setActiveRoute] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(focusedCustomer);

  const effectiveMask = privacyMode || !user?.permissions?.canUnmaskPII;
  const isDev = Boolean(user?.permissions?.canViewFullCustomerBase);

  const latestRecordByCustomer = useMemo(() => {
    const map = new Map();
    for (const r of serviceRecords) {
      const prev = map.get(r.customerId);
      if (!prev || new Date(r.serviceDate) > new Date(prev.serviceDate)) {
        map.set(r.customerId, r);
      }
    }
    return map;
  }, [serviceRecords]);

  const enrichedCustomers = useMemo(() => {
    return customers.map((c) => {
      const rec = latestRecordByCustomer.get(c.id) || null;
      const urgency = getServiceUrgency(rec);
      return { ...c, latestRecord: rec, urgency };
    });
  }, [customers, latestRecordByCustomer]);

  const visibleCustomers = useMemo(() => {
    return enrichedCustomers.filter((c) => {
      if (districtFilter !== 'ALL' && c.district !== districtFilter) return false;
      if (urgencyFilter !== 'ALL' && c.urgency.code !== urgencyFilter) return false;
      return true;
    });
  }, [enrichedCustomers, districtFilter, urgencyFilter]);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
    const map = L.map(mapRef.current, {
      center: [7.8731, 80.7718],
      zoom: 8,
      zoomControl: false
    });
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const theme = MAP_THEMES.find((t) => t.id === themeId) || MAP_THEMES[0];
    tileLayer.current = L.tileLayer(theme.url, { attribution: theme.attribution, maxZoom: 19 }).addTo(map);
    markersLayer.current = L.layerGroup().addTo(map);
    routeLayer.current = L.layerGroup().addTo(map);
    mapInstance.current = map;

    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 180);

    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstance.current || !tileLayer.current) return;
    const theme = MAP_THEMES.find((t) => t.id === themeId) || MAP_THEMES[0];
    mapInstance.current.removeLayer(tileLayer.current);
    tileLayer.current = L.tileLayer(theme.url, { attribution: theme.attribution, maxZoom: 19 }).addTo(mapInstance.current);
  }, [themeId]);

  useEffect(() => {
    if (!mapInstance.current || !markersLayer.current) return;
    markersLayer.current.clearLayers();

    visibleCustomers.forEach((c) => {
      const color = c.urgency.color;
      const isUrgent = c.urgency.code === 'OVERDUE' || c.urgency.code === 'DUE_SOON';
      const marker = L.circleMarker([c.latitude, c.longitude], {
        radius: isUrgent ? 8.5 : 6,
        color: '#0b0f1d',
        weight: 1.5,
        fillColor: color,
        fillOpacity: isUrgent ? 0.95 : 0.85
      });

      marker.bindTooltip(
        `<div style="font-size:11px;font-weight:600">${c.name}</div><div style="font-size:10px;opacity:0.8">${c.district} • ${c.urgency.label}</div>`,
        { direction: 'top', className: 'du-leaflet-popup' }
      );

      marker.on('click', () => {
        setSelectedCustomer(c);
      });

      marker.addTo(markersLayer.current);
    });

    if (districtFilter !== 'ALL' && visibleCustomers.length > 0) {
      const bounds = L.latLngBounds(visibleCustomers.map((c) => [c.latitude, c.longitude]));
      mapInstance.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
    }
  }, [visibleCustomers, districtFilter]);

  useEffect(() => {
    if (!focusedCustomer || !mapInstance.current) return;
    const match = enrichedCustomers.find((c) => c.id === focusedCustomer.id) || focusedCustomer;
    setSelectedCustomer(match);
    mapInstance.current.setView([match.latitude, match.longitude], 14, { animate: true });
    onClearFocusedCustomer?.();
  }, [focusedCustomer, enrichedCustomers, onClearFocusedCustomer]);

  const handleOptimizeRoute = (customOrigin = null) => {
    const origin = customOrigin || getDefaultCoordsForDistrict(routeHub);
    const candidates = enrichedCustomers
      .filter((c) => c.latestRecord && (districtFilter === 'ALL' || c.district === districtFilter))
      .map((c) => ({
        ...c,
        urgencyScore: c.urgency.score
      }));

    const result = optimizeServiceRoute(origin, candidates, routeStopsCount);
    setActiveRoute({ origin, ...result });

    if (routeLayer.current && mapInstance.current) {
      routeLayer.current.clearLayers();
      if (result.orderedStops.length > 0) {
        const latlngs = [
          [origin.lat, origin.lng],
          ...result.orderedStops.map((s) => [s.latitude, s.longitude])
        ];
        L.polyline(latlngs, {
          color: '#22d3ee',
          weight: 3.5,
          dashArray: '8, 6',
          opacity: 0.9
        }).addTo(routeLayer.current);

        result.orderedStops.forEach((s, idx) => {
          const badge = L.divIcon({
            className: 'custom-route-badge',
            html: `<div style="width:22px;height:22px;border-radius:999px;background:#7e22ce;color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #22d3ee;box-shadow:0 2px 8px rgba(0,0,0,0.6)">${idx + 1}</div>`,
            iconSize: [22, 22]
          });
          L.marker([s.latitude, s.longitude], { icon: badge })
            .on('click', () => setSelectedCustomer(s))
            .addTo(routeLayer.current);
        });

        mapInstance.current.fitBounds(L.latLngBounds(latlngs), { padding: [50, 50] });
      }
    }
  };

  const handleUseMyGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleOptimizeRoute({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        handleOptimizeRoute(getDefaultCoordsForDistrict(routeHub));
      }
    );
  };

  const clearRoute = () => {
    setActiveRoute(null);
    routeLayer.current?.clearLayers();
  };

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-2xl border border-purple-500/25 bg-[#0b0f1d]/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-white flex items-center gap-1.5 mr-1">
            <MapPin className="w-4 h-4 text-cyan-400" /> Sri Lanka Geo-Command ({visibleCustomers.length})
          </span>

          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            <option value="ALL">All 25 Districts ({customers.length})</option>
            {ALL_SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>

          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            <option value="ALL">All States</option>
            <option value="OVERDUE">Overdue (Red)</option>
            <option value="DUE_SOON">Due Soon (Amber)</option>
            <option value="PARTS">Parts Pending (Purple)</option>
            <option value="HEALTHY">Healthy (Green)</option>
            <option value="NONE">Unserviced (Cyan)</option>
          </select>

          <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-xl px-2 py-1">
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <select
              value={themeId}
              onChange={(e) => setThemeId(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none"
            >
              {MAP_THEMES.map((t) => <option key={t.id} value={t.id} className="bg-slate-900">{t.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={routeHub}
            onChange={(e) => setRouteHub(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            {ALL_SRI_LANKA_DISTRICTS.map((d) => <option key={d} value={d}>Start: {d}</option>)}
          </select>

          <select
            value={routeStopsCount}
            onChange={(e) => setRouteStopsCount(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
          >
            <option value={3}>3 Stops</option>
            <option value={5}>5 Stops</option>
            <option value={8}>8 Stops</option>
          </select>

          <button
            onClick={() => handleOptimizeRoute()}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Route
          </button>

          <button
            onClick={() => {
              setDistrictFilter('ALL');
              setUrgencyFilter('ALL');
              mapInstance.current?.setView([7.8731, 80.7718], 8, { animate: true });
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-purple-500/40 text-xs font-semibold text-slate-300 cursor-pointer"
          >
            Reset SL
          </button>

          <button
            onClick={handleUseMyGps}
            title="Optimize from my live GPS location"
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-cyan-500/40 text-xs font-semibold text-cyan-300 flex items-center gap-1 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" /> GPS
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div
          className="lg:col-span-3 relative rounded-2xl border border-purple-500/25 overflow-hidden bg-slate-950"
          style={{ height: '580px', width: '100%' }}
        >
          <div ref={mapRef} className={themeId === 'dark' ? 'du-dark-tiles' : ''} style={{ height: '100%', width: '100%', zIndex: 10 }} />

          <div className="absolute bottom-3 left-3 z-20 px-3 py-2 rounded-xl bg-[#0b0f1d]/90 backdrop-blur-md border border-slate-700/80 flex flex-wrap gap-3 text-[11px]">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Overdue</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Due Soon</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Parts</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Healthy</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Unserviced</span>
          </div>
        </div>

        <div className="rounded-2xl border border-purple-500/25 bg-[#0b0f1d]/95 p-4 flex flex-col justify-between max-h-[580px] overflow-y-auto">
          {activeRoute ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <Route className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white">AI Dispatch Route</h3>
                </div>
                <button onClick={clearRoute} className="text-xs text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-cyan-300 font-semibold">
                {activeRoute.orderedStops.length} Stops • Total ~{activeRoute.totalDistanceKm} km
              </div>
              <div className="space-y-2">
                {activeRoute.orderedStops.map((s, idx) => (
                  <div
                    key={s.id}
                    onClick={() => setSelectedCustomer(s)}
                    className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-purple-500/40 cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-300">Stop #{idx + 1}</span>
                      <span className="text-[10px] text-cyan-400">+{s.legDistanceKm} km</span>
                    </div>
                    <div className="text-xs font-semibold text-white">{s.name}</div>
                    <div className="text-[11px] text-slate-400">{s.latestRecord?.modelType} • {s.urgency.label}</div>
                    <a
                      href={s.googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[10px] text-emerald-400 hover:underline pt-0.5"
                    >
                      <Navigation className="w-3 h-3" /> Google Maps Directions
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ) : selectedCustomer ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                    {selectedCustomer.sectorCategory} • {selectedCustomer.district}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-1.5">{selectedCustomer.name}</h3>
                </div>
                <button onClick={() => setSelectedCustomer(null)} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div><strong className="text-slate-400">Laboratory Name:</strong> {selectedCustomer.name}</div>
                <div><strong className="text-slate-400">Account Holder:</strong> {selectedCustomer.contactPerson || selectedCustomer.salesRep || "N/A"}</div>
                {isDev && (
                  <>
                    <div><strong className="text-slate-400">Address:</strong> {maskAddress(selectedCustomer.address, effectiveMask)}</div>
                    <div><strong className="text-slate-400">Phone:</strong> {maskPhone(selectedCustomer.phone, effectiveMask)}</div>
                  </>
                )}
              </div>

              {selectedCustomer.latestRecord ? (
                <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/70 space-y-1.5 text-xs">
                  <div className="font-mono font-bold text-cyan-400">{selectedCustomer.latestRecord.serviceNumber}</div>
                  <div className="text-white font-semibold">{selectedCustomer.latestRecord.modelType}</div>
                  <div className="text-slate-400">Serviced: {selectedCustomer.latestRecord.serviceDate}</div>
                  <div className="text-emerald-300 font-semibold">Next Due: {selectedCustomer.latestRecord.nextServiceDate}</div>
                </div>
              ) : (
                <div className="p-3 rounded-xl border border-slate-800 bg-slate-900/40 text-xs text-slate-400">
                  No service logs recorded yet for this facility.
                </div>
              )}

              <div className="space-y-2 pt-2">
                {user?.permissions?.canEdit && (
                  <button
                    onClick={() => onLogServiceForCustomer(selectedCustomer)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" /> Log / Update Service
                  </button>
                )}
                <a
                  href={selectedCustomer.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Navigate in Google Maps
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center my-auto py-10 space-y-2">
              <MapPin className="w-8 h-8 text-purple-400 mx-auto opacity-80" />
              <div className="text-sm font-bold text-white">Select Any Facility Pin</div>
              <p className="text-xs text-slate-400">
                Click any marker on the Sri Lanka map to inspect analyzer service status, or click <strong>AI Route</strong> to plan your optimal field trip.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};