import React, { useState } from 'react';
import { ShieldCheck, Lock, Download, RefreshCw, Server, Trash2, CheckCircle2 } from 'lucide-react';
import { encryptVaultPayload, getVaultSettings, saveVaultSettings } from '../lib/security';

export const SecurityAuditView = ({
  user,
  auditLogs = [],
  serviceRecords = [],
  privacyMode,
  setPrivacyMode,
  onClearAuditLogs,
  onSyncLiveApi
}) => {
  const initialSettings = getVaultSettings();
  const [apiEndpoint, setApiEndpoint] = useState(initialSettings.apiEndpoint || 'http://192.168.2.79:8080');
  const [bearerToken, setBearerToken] = useState('');
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [syncMessage, setSyncMessage] = useState('');

  const handleEncryptedBackup = async () => {
    const pass = vaultPassphrase.trim() || 'DU-Works-2026-Vault!';
    const payload = await encryptVaultPayload(
      { exportedAt: new Date().toISOString(), serviceRecords },
      pass
    );
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DU_Mediccon_Encrypted_Vault_${new Date().toISOString().slice(0, 10)}.duvault.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApiSync = async () => {
    setSyncMessage('Connecting to Mediccon LIS API...');
    saveVaultSettings({ ...initialSettings, apiEndpoint });
    try {
      const count = await onSyncLiveApi(apiEndpoint, bearerToken);
      setSyncMessage(`Synced ${count} live customers from Mediccon LIS Server.`);
    } catch (err) {
      setSyncMessage(`Offline / LAN unreachable (${err.message}). Using embedded 638-customer base.`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          High-Privacy & Security Command Center
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          RBAC Enforcement, AES-256-GCM Encrypted Vault, PII Masking & Tamper-Evident Audit Trail
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Privacy & Vault */}
        <div className="p-5 rounded-2xl border border-purple-500/25 bg-[#0b0f1d]/90 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-purple-400" />
            Zero-Trust Vault & PII Shield
          </h2>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-white">Field Privacy Masking (PII Shield)</div>
              <div className="text-[11px] text-slate-400">Masks customer phone, email, TIN, and street address</div>
            </div>
            <button
              onClick={() => setPrivacyMode(!privacyMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                privacyMode ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {privacyMode ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Export AES-256-GCM Encrypted Service Backup
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={vaultPassphrase}
                onChange={(e) => setVaultPassphrase(e.target.value)}
                placeholder="Passphrase (default: DU-Works-2026-Vault!)"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              />
              <button
                onClick={handleEncryptedBackup}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Encrypt & Save
              </button>
            </div>
          </div>
        </div>

        {/* Mediccon LIS API Bridge */}
        <div className="p-5 rounded-2xl border border-purple-500/25 bg-[#0b0f1d]/90 space-y-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            Mediccon LIS Live API Bridge
          </h2>
          <p className="text-xs text-slate-400">
            Embedded 638-customer Sri Lanka base is active offline. Optionally connect to your Mediccon LIS Server PC (`:8080/api/v1/customers`) for live LAN sync.
          </p>
          <div className="space-y-2.5">
            <input
              type="text"
              value={apiEndpoint}
              onChange={(e) => setApiEndpoint(e.target.value)}
              placeholder="http://192.168.2.79:8080"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono"
            />
            <input
              type="password"
              value={bearerToken}
              onChange={(e) => setBearerToken(e.target.value)}
              placeholder="Optional Bearer JWT Token"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono"
            />
            <button
              onClick={handleApiSync}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-xs font-semibold text-cyan-300 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Sync Live Customer Base
            </button>
            {syncMessage && (
              <div className="text-xs text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> {syncMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-2xl border border-purple-500/20 bg-[#0b0f1d]/90 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white">Security & Operations Audit Trail ({auditLogs.length})</h3>
          {user?.permissions?.canConfigureSecurity && (
            <button
              onClick={onClearAuditLogs}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-rose-500/40 text-xs text-rose-300 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Logs
            </button>
          )}
        </div>
        <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70 text-xs">
          {auditLogs.length === 0 ? (
            <div className="py-6 text-center text-slate-400">No security events recorded yet.</div>
          ) : (
            auditLogs.map((log) => (
              <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <span className="font-mono text-[11px] text-cyan-400 mr-2">{log.action}</span>
                  <span className="text-white font-medium">{log.target}</span>
                  {log.details && <span className="text-slate-400 ml-2">— {log.details}</span>}
                </div>
                <div className="text-[11px] text-slate-500 shrink-0">
                  {log.actor} ({log.role}) • {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};