import { ANALYZER_MODELS, ENGINEERS } from './analyzerCatalog';

const SERVICE_STORAGE_KEY = 'du_mediccon_service_records_v3';

/**
 * Computes days until nextServiceDate relative to today (negative = overdue).
 */
export function getDaysUntilService(nextServiceDate) {
  if (!nextServiceDate) return null;
  const target = new Date(nextServiceDate + 'T00:00:00');
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

/**
 * Derives urgency status from nextServiceDate and record status.
 */
export function getServiceUrgency(record) {
  if (!record) return { code: 'NONE', label: 'No Service', color: '#38bdf8', score: 0 };
  if (record.status === 'Parts Pending') {
    return { code: 'PARTS', label: 'Parts Pending', color: '#a855f7', score: 75 };
  }
  const days = getDaysUntilService(record.nextServiceDate);
  if (days === null) return { code: 'NONE', label: 'Unscheduled', color: '#64748b', score: 10 };
  if (days < 0) {
    return { code: 'OVERDUE', label: `Overdue ${Math.abs(days)}d`, color: '#ef4444', score: 100 + Math.min(Math.abs(days), 60) };
  }
  if (days <= 14) {
    return { code: 'DUE_SOON', label: days === 0 ? 'Due Today' : `Due in ${days}d`, color: '#f59e0b', score: 65 - days };
  }
  return { code: 'HEALTHY', label: `Healthy (${days}d)`, color: '#10b981', score: 15 };
}

export function addDaysISO(dateStr, days) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + Number(days || 90));
  return d.toISOString().slice(0, 10);
}

export function generateNextServiceNumber(records) {
  const year = new Date().getFullYear();
  const prefix = `SRV-${year}-`;
  let maxSeq = 1000;
  for (const r of records) {
    if (r.serviceNumber && r.serviceNumber.startsWith(prefix)) {
      const n = parseInt(r.serviceNumber.slice(prefix.length), 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

function isoOffset(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
}

/**
 * Generates realistic initial service records linked to actual Mediccon customers.
 */
export function seedInitialServiceRecords() {
  return [];
}

export function loadServiceRecords() {
  try { localStorage.removeItem('du_mediccon_service_records_v1'); localStorage.removeItem('du_mediccon_service_records_v2'); } catch {}
  try {
    const raw = localStorage.getItem(SERVICE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback to seed
  }
  const seeded = [];
  saveServiceRecords(seeded);
  return seeded;
}

export function saveServiceRecords(records) {
  try {
    localStorage.setItem(SERVICE_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore quota errors
  }
}