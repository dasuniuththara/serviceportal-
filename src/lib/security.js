// High-Privacy & High-Security Engine: RBAC, PII Masking, SHA-256 Auth, AES-GCM Vault & Audit Log

const AUDIT_STORAGE_KEY = 'du_mediccon_audit_log_v1';
const VAULT_CONFIG_KEY = 'du_mediccon_vault_config_v1';

export const ROLES = {
  ADMIN: {
    id: 'ADMIN',
    label: 'Service Admin / Manager',
    canEdit: true,
    canDelete: true,
    canUnmaskPII: true,
    canExport: true,
    canConfigureSecurity: true
  },
  ENGINEER: {
    id: 'ENGINEER',
    label: 'Field Service Engineer',
    canEdit: true,
    canDelete: false,
    canUnmaskPII: true,
    canExport: true,
    canConfigureSecurity: false
  },
  AUDITOR: {
    id: 'AUDITOR',
    label: 'Compliance Auditor (Read-Only)',
    canEdit: false,
    canDelete: false,
    canUnmaskPII: false,
    canExport: false,
    canConfigureSecurity: false
  }
};

const HASH_DEV = '20b9a370f9ddf2ca224529a40e4d8ad61285cac6596a2927867c7ba0bb66a394';
const HASH_ADMIN = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';
const HASH_STAFF = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

export const DEFAULT_USERS = [
  { id: 'usr-dev', empNo: '0237', username: 'developer', displayName: 'Dasuni Uththara (Super Admin / Lead Dev)', role: 'ADMIN', region: 'All Sri Lanka (25 Districts)', pinHash: HASH_DEV },
  { id: 'usr-admin', empNo: '-', username: 'admin', displayName: 'Mediccon Depot Admin', role: 'ADMIN', region: 'All Sri Lanka (25 Districts)', pinHash: HASH_ADMIN },
  { id: 'usr-4', empNo: '0193', username: 'ayomal', displayName: 'Ayomal Bandara (Service Manager)', role: 'ADMIN', region: 'Comprehensive Service Management', pinHash: HASH_STAFF },
  { id: 'usr-7', empNo: '0191', username: 'hasitha', displayName: 'Hasitha Lashan (Head Of Govt Sector)', role: 'ADMIN', region: 'Government Sector', pinHash: HASH_STAFF },
  { id: 'usr-10', empNo: '0196', username: 'vimukthi', displayName: 'Vimukthi Sri Deshapriya (Head Of Private Sector)', role: 'ADMIN', region: 'Private Sector', pinHash: HASH_STAFF },
  { id: 'usr-1', empNo: '0205', username: 'yasath', displayName: 'Yasath Alahakoon (Workshop Engineer)', role: 'ENGINEER', region: 'Colombo / Central Workshop', pinHash: HASH_STAFF },
  { id: 'usr-8', empNo: '0212', username: 'dinusha', displayName: 'Dinusha Gunawardhana (Bio Medical Engineer)', role: 'ENGINEER', region: 'Western / Islandwide', pinHash: HASH_STAFF },
  { id: 'usr-11', empNo: '0086', username: 'isuru', displayName: 'Isuru Niranjana (Regional Engineer - Kandy)', role: 'ENGINEER', region: 'Kandy / Central Province', pinHash: HASH_STAFF },
  { id: 'usr-3', empNo: '0076', username: 'nadeeshan', displayName: 'Tharindu Nadeeshan (Technical Executive)', role: 'ENGINEER', region: 'Islandwide', pinHash: HASH_STAFF },
  { id: 'usr-5', empNo: '0258', username: 'nisal', displayName: 'Nisal (Bio Medical Technician)', role: 'ENGINEER', region: 'Field Service', pinHash: HASH_STAFF },
  { id: 'usr-6', empNo: '0249', username: 'mahesh', displayName: 'Mahesh Madushanka (Bio Medical Technician)', role: 'ENGINEER', region: 'Field Service', pinHash: HASH_STAFF },
  { id: 'usr-12', empNo: '0177', username: 'kavindu', displayName: 'Kavindu Wijayalath (Bio Medical Technician)', role: 'ENGINEER', region: 'Field Service', pinHash: HASH_STAFF },
  { id: 'usr-14', empNo: '0232', username: 'yasiru', displayName: 'Yasiru Gunasekara (Bio Medical Technician)', role: 'ENGINEER', region: 'Field Service', pinHash: HASH_STAFF },
  { id: 'usr-15', empNo: '0245', username: 'lakshan', displayName: 'Lakshan Perera (Bio Medical Technician)', role: 'ENGINEER', region: 'Field Service', pinHash: HASH_STAFF },
  { id: 'usr-2', empNo: '-', username: 'dulaj', displayName: 'Dulaj Jayasekara (Trainee Technician)', role: 'ENGINEER', region: 'Workshop & Field Support', pinHash: HASH_STAFF },
  { id: 'usr-13', empNo: '0230', username: 'sadee', displayName: 'Edirisinghe Sadee (Area Sales Manager)', role: 'ENGINEER', region: 'Regional Sales & Support', pinHash: HASH_STAFF },
  { id: 'usr-16', empNo: '0257', username: 'jayani', displayName: 'Jayani Ekanayaka (Technical Coordinator)', role: 'ENGINEER', region: 'Coordination Desk', pinHash: HASH_STAFF },
  { id: 'usr-17', empNo: '0150', username: 'saluki', displayName: 'Saluki Samindika (Secretary To CEO)', role: 'ENGINEER', region: 'Head Office', pinHash: HASH_STAFF },
  { id: 'usr-shehan', empNo: '-', username: 'audit', displayName: 'Shehan (Internal / Quality Auditor)', role: 'AUDITOR', region: 'Quality Audit (Masked PII)', pinHash: HASH_STAFF }
];

export async function authenticateCredentials(username, password) {
  const cleanUser = (username || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();
  if (!cleanUser || !cleanPass) return null;
  const user = DEFAULT_USERS.find((u) => u.username.toLowerCase() === cleanUser);
  if (!user) return null;
  const hash = await sha256Hex(cleanPass);
  if (hash !== user.pinHash) return null;
  const isDev = user.username.toLowerCase() === 'developer';
  const basePerms = ROLES[user.role];
  return {
    ...user,
    isDeveloper: isDev,
    permissions: {
      ...basePerms,
      canUnmaskPII: isDev,
      canExport: isDev,
      canViewFullCustomerBase: isDev,
      canPrint: isDev
    }
  };
}
// Pure-JS SHA-256 fallback for non-HTTPS LAN origins (e.g. http://192.168.x.x:5173) where crypto.subtle is unavailable
function sha256FallbackHex(ascii) {
  const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words = [];
  const asciiBitLength = ascii.length * 8;
  let hash = sha256FallbackHex.h || [];
  let k = sha256FallbackHex.k || [];
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  sha256FallbackHex.h = hash;
  sha256FallbackHex.k = k;
  hash = hash.slice(0);
  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;
  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash;
    hash = hash.slice(0, 8);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

export async function sha256Hex(text) {
  const str = String(text);
  if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) {
    const enc = new TextEncoder().encode(str);
    const buf = await globalThis.crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const utf8Bytes = unescape(encodeURIComponent(str));
  return sha256FallbackHex(utf8Bytes);
}
// Masking helpers for High-Privacy Shield mode
export function maskPhone(phone, isMasked) {
  if (!phone) return 'â€”';
  if (!isMasked) return phone;
  const clean = String(phone).trim();
  if (clean.length <= 4) return '****';
  return clean.slice(0, 4) + ' *** **' + clean.slice(-2);
}

export function maskEmail(email, isMasked) {
  if (!email) return 'â€”';
  if (!isMasked) return email;
  const parts = String(email).split('@');
  if (parts.length !== 2) return '***@***';
  const local = parts[0];
  return (local.slice(0, 2) || '*') + '***@' + parts[1];
}

export function maskTin(tin, isMasked) {
  if (!tin) return 'â€”';
  if (!isMasked) return tin;
  const s = String(tin);
  return s.length > 4 ? 'â€¢â€¢â€¢â€¢â€¢' + s.slice(-4) : 'â€¢â€¢â€¢â€¢';
}

export function maskAddress(addr, isMasked) {
  if (!addr) return 'â€”';
  if (!isMasked) return addr;
  return addr.length > 18 ? addr.slice(0, 14) + ' â€¢â€¢â€¢â€¢â€¢â€¢ [REDACTED]' : '[REDACTED]';
}

// Audit Log persistence
export function getAuditLogs() {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function recordAuditEvent({ actor, role, action, target, details, severity = 'INFO' }) {
  try {
    const logs = getAuditLogs();
    const entry = {
      id: 'AUD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
      timestamp: new Date().toISOString(),
      actor: actor || 'System',
      role: role || 'SYSTEM',
      action,
      target: target || 'â€”',
      details: details || '',
      severity
    };
    const updated = [entry, ...logs].slice(0, 300);
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearAuditLogs() {
  localStorage.removeItem(AUDIT_STORAGE_KEY);
  return [];
}

// AES-GCM Encryption helpers for sensitive local vault export/backup
async function deriveAesKey(passphrase, salt) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVaultPayload(jsonData, passphrase) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(jsonData));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return {
    alg: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256-100K',
    salt: btoa(String.fromCharCode(...salt)),
    iv: btoa(String.fromCharCode(...iv)),
    ciphertext: btoa(String.fromCharCode(...new Uint8Array(cipher))),
    createdAt: new Date().toISOString()
  };
}

export function getVaultSettings() {
  try {
    const raw = localStorage.getItem(VAULT_CONFIG_KEY);
    return raw ? JSON.parse(raw) : { autoLockMinutes: 15, defaultPrivacyMask: false, apiEndpoint: '' };
  } catch {
    return { autoLockMinutes: 15, defaultPrivacyMask: false, apiEndpoint: '' };
  }
}

export function saveVaultSettings(settings) {
  localStorage.setItem(VAULT_CONFIG_KEY, JSON.stringify(settings));
}
