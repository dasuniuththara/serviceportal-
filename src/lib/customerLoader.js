import RAW_CUSTOMERS from '../data/customers.json';
import { getDefaultCoordsForDistrict } from './sriLankaDistricts';

/**
 * Normalizes a customer record from Mediccon LIS (either full_customer_base.json or API v1).
 */
export function normalizeCustomer(c, idx = 0) {
  const district = (c.district || 'Colombo').trim();
  const fallbackCoords = getDefaultCoordsForDistrict(district);
  const lat = Number.isFinite(Number(c.latitude)) && Number(c.latitude) !== 0
    ? Number(c.latitude)
    : fallbackCoords.lat;
  const lng = Number.isFinite(Number(c.longitude)) && Number(c.longitude) !== 0
    ? Number(c.longitude)
    : fallbackCoords.lng;

  const tags = Array.isArray(c.company_tags) && c.company_tags.length > 0
    ? c.company_tags.map((t) => t.sub_company_code || t.sub_company_name || t)
    : ['MHC'];

  const primarySales = Array.isArray(c.sales_assignments) && c.sales_assignments.length > 0
    ? c.sales_assignments[0]
    : null;

  return {
    id: c.id ?? idx + 1,
    code: c.code || `CUST-${String(c.id ?? idx + 1).padStart(4, '0')}`,
    name: c.name || 'Unnamed Facility',
    facilityType: c.facility_type || 'Laboratory',
    sectorCategory: c.sector_category || c.customer_category || 'Private',
    district,
    address: c.address || `${district}, Sri Lanka`,
    phone: c.phone || '',
    email: c.email || '',
    contactPerson: c.contact_person || primarySales?.sr_name || 'Lab In-Charge',
    tinNumber: c.tin_number || '',
    latitude: lat,
    longitude: lng,
    googleMapsUrl: c.google_maps_url || `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    businessModel: c.business_model || 'Standard',
    companyTags: tags,
    salesRep: primarySales?.sr_name || c.registered_by || 'Unassigned',
    salesRepPhone: primarySales?.sr_phone || '',
    salesManager: primarySales?.sm_name || '',
    instruments: Array.isArray(c.instruments) ? c.instruments : []
  };
}

export function loadEmbeddedCustomers() {
  if (!Array.isArray(RAW_CUSTOMERS)) return [];
  return RAW_CUSTOMERS.map((c, idx) => normalizeCustomer(c, idx));
}

/**
 * Optional live sync from Mediccon LIS Server PC API (/api/v1/customers).
 */
export async function fetchLiveMedicconCustomers(baseUrl, bearerToken) {
  const cleanUrl = baseUrl.replace(/\/+$/, '');
  const headers = { 'Content-Type': 'application/json' };
  if (bearerToken) {
    headers['Authorization'] = `Bearer ${bearerToken}`;
  }
  const res = await fetch(`${cleanUrl}/api/v1/customers`, { headers });
  if (!res.ok) {
    throw new Error(`Mediccon API error: HTTP ${res.status}`);
  }
  const json = await res.json();
  const list = json.customers || json.data || [];
  return list.map((c, idx) => normalizeCustomer(c, idx));
}