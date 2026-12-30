import React, { useState, useMemo, useEffect } from 'react';
import { X, Printer, CheckSquare, Square, Calendar, Wrench, Building2 } from 'lucide-react';
import { ANALYZER_MODELS, ENGINEERS, SERVICE_TYPES, getModelInfo } from '../lib/analyzerCatalog';
import { addDaysISO, generateNextServiceNumber } from '../lib/serviceStore';

export const ServiceModal = ({
  isOpen,
  onClose,
  onSave,
  customers = [],
  existingRecords = [],
  editingRecord = null,
  preselectedCustomer = null,
  readOnly = false,
  canPrint = false,
  canViewFullCustomerBase = false
}) => {
  const todayISO = new Date().toISOString().slice(0, 10);

  const initialCustomer = useMemo(() => {
    if (editingRecord) {
      return customers.find((c) => c.id === editingRecord.customerId) || null;
    }
    return preselectedCustomer || customers[0] || null;
  }, [editingRecord, preselectedCustomer, customers]);

  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerList, setShowCustomerList] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    editingRecord?.customerId || preselectedCustomer?.id || initialCustomer?.id || ''
  );
  const [serviceNumber, setServiceNumber] = useState(
    editingRecord?.serviceNumber || generateNextServiceNumber(existingRecords)
  );
  const [modelType, setModelType] = useState(editingRecord?.modelType || ANALYZER_MODELS[0].name);
  const [customModel, setCustomModel] = useState('');
  const [serialNumber, setSerialNumber] = useState(editingRecord?.serialNumber || '');
  const [serviceType, setServiceType] = useState(editingRecord?.serviceType || SERVICE_TYPES[0]);
  const [serviceDate, setServiceDate] = useState(editingRecord?.serviceDate || todayISO);
  const [intervalDays, setIntervalDays] = useState(editingRecord?.intervalDays || 90);
  const [nextServiceDate, setNextServiceDate] = useState(
    editingRecord?.nextServiceDate || addDaysISO(todayISO, 90)
  );
  const [engineerName, setEngineerName] = useState(editingRecord?.engineerName || ENGINEERS[0].name);
  const [status, setStatus] = useState(editingRecord?.status || 'Completed');
  const [partsReplaced, setPartsReplaced] = useState(editingRecord?.partsReplaced || '');
  const [notes, setNotes] = useState(editingRecord?.notes || '');
  const [customerSignOff, setCustomerSignOff] = useState(editingRecord?.customerSignOff ?? false);
  const [checklist, setChecklist] = useState(() => {
    if (editingRecord?.checklistCompleted) return editingRecord.checklistCompleted;
    const info = getModelInfo(editingRecord?.modelType || ANALYZER_MODELS[0].name);
    return (info?.checklist || []).map((label) => ({ label, done: false }));
  });

  useEffect(() => {
    if (!isOpen) return;
    const defaultCust = editingRecord
      ? customers.find((c) => String(c.id) === String(editingRecord.customerId))
      : preselectedCustomer || customers[0];
    setCustomerSearch('');
    setShowCustomerList(false);
    setSelectedCustomerId(editingRecord?.customerId ?? preselectedCustomer?.id ?? defaultCust?.id ?? '');
    setServiceNumber(editingRecord?.serviceNumber || generateNextServiceNumber(existingRecords));

    const recModel = editingRecord?.modelType || ANALYZER_MODELS[0].name;
    const knownModel = getModelInfo(recModel);
    if (editingRecord && !knownModel) {
      setModelType('__CUSTOM__');
      setCustomModel(recModel);
    } else {
      setModelType(knownModel ? knownModel.name : recModel);
      setCustomModel('');
    }

    setSerialNumber(editingRecord?.serialNumber || '');
    setServiceType(editingRecord?.serviceType || SERVICE_TYPES[0]);
    const sDate = editingRecord?.serviceDate || todayISO;
    const intDays = editingRecord?.intervalDays || knownModel?.defaultIntervalDays || 90;
    setServiceDate(sDate);
    setIntervalDays(intDays);
    setNextServiceDate(editingRecord?.nextServiceDate || addDaysISO(sDate, intDays));
    setEngineerName(editingRecord?.engineerName || ENGINEERS[0].name);
    setStatus(editingRecord?.status || 'Completed');
    setPartsReplaced(editingRecord?.partsReplaced || '');
    setNotes(editingRecord?.notes || '');
    setCustomerSignOff(editingRecord?.customerSignOff ?? false);
    if (editingRecord?.checklistCompleted) {
      setChecklist(editingRecord.checklistCompleted);
    } else {
      const info = knownModel || ANALYZER_MODELS[0];
      setChecklist((info?.checklist || []).map((label) => ({ label, done: false })));
    }
  }, [isOpen, editingRecord, preselectedCustomer]);

  if (!isOpen) return null;

  const filteredCustomers = customers
    .filter((c) => {
      if (!customerSearch.trim()) return true;
      const q = customerSearch.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
      );
    })
;

  const selectedCustomer = customers.find((c) => String(c.id) === String(selectedCustomerId));

  const handleModelChange = (newModel) => {
    setModelType(newModel);
    const info = getModelInfo(newModel);
    if (info) {
      setIntervalDays(info.defaultIntervalDays);
      setNextServiceDate(addDaysISO(serviceDate, info.defaultIntervalDays));
      setChecklist(info.checklist.map((label) => ({ label, done: false })));
    }
  };

  const handleServiceDateChange = (newDate) => {
    setServiceDate(newDate);
    setNextServiceDate(addDaysISO(newDate, intervalDays));
  };

  const handleIntervalChange = (days) => {
    const d = Number(days);
    setIntervalDays(d);
    setNextServiceDate(addDaysISO(serviceDate, d));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (readOnly) return;
    const finalModel = modelType === '__CUSTOM__' ? (customModel.trim() || 'Custom Analyzer') : modelType;
    const cust = selectedCustomer || { id: 0, code: 'CUST-0000', name: 'Walk-in Facility', district: 'Colombo', facilityType: 'Laboratory' };

    onSave({
      id: editingRecord?.id || 'rec-' + Date.now().toString(36),
      serviceNumber: serviceNumber.trim(),
      customerId: cust.id,
      customerCode: cust.code,
      customerName: cust.name,
      district: cust.district,
      facilityType: cust.facilityType,
      modelType: finalModel,
      serialNumber: serialNumber.trim() || 'SN-UNSPECIFIED',
      serviceType,
      serviceDate,
      nextServiceDate,
      intervalDays: Number(intervalDays),
      engineerName,
      status,
      checklistCompleted: checklist,
      partsReplaced: partsReplaced.trim(),
      notes: notes.trim(),
      customerSignOff,
      createdAt: editingRecord?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl border border-purple-500/30 bg-[#0b0f1d] text-slate-100 shadow-2xl my-6 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-purple-500/20 flex items-center justify-between bg-gradient-to-r from-purple-950/50 to-slate-900">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                {editingRecord ? `Service Job Card: ${serviceNumber}` : 'Log New Field Service'}
              </h2>
              <p className="text-xs text-slate-400">DU Works × Mediccon Engineering Protocol</p>
            </div>
          </div>
          <div className="flex items-center gap-2 no-print">
            {canPrint && (
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Customer Selection */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Mediccon Customer Facility
              </label>
              {selectedCustomer && (
                <span className="text-xs text-cyan-400 font-medium">
                  {selectedCustomer.district} • {selectedCustomer.facilityType}
                </span>
              )}
            </div>

            {selectedCustomer && (
              <div className="px-3.5 py-2.5 rounded-lg bg-purple-500/10 border border-purple-500/40 flex items-center justify-between gap-2">
                <div className="text-sm font-semibold text-white truncate">
                  {canViewFullCustomerBase
                    ? `${selectedCustomer.name} (${selectedCustomer.district} — ${selectedCustomer.sectorCategory})`
                    : `${selectedCustomer.name} — Account Holder: ${selectedCustomer.contactPerson || selectedCustomer.salesRep || 'N/A'}`}
                </div>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => setShowCustomerList((v) => !v)}
                    className="shrink-0 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-cyan-300 cursor-pointer"
                  >
                    {showCustomerList ? 'Hide List' : 'Change'}
                  </button>
                )}
              </div>
            )}

            {!readOnly && (
              <div className="relative">
                <input
                  type="text"
                  value={customerSearch}
                  onFocus={() => setShowCustomerList(true)}
                  onChange={(e) => {
                    setCustomerSearch(e.target.value);
                    setShowCustomerList(true);
                  }}
                  placeholder={`Search all ${customers.length} Mediccon customers by name or district...`}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:border-purple-500 focus:outline-none"
                />

                {(showCustomerList || customerSearch.trim().length > 0) && (
                  <div className="mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-purple-500/30 bg-slate-950 divide-y divide-slate-800/70 shadow-xl">
                    {filteredCustomers.length === 0 ? (
                      <div className="px-3.5 py-3 text-xs text-slate-400">No matching customers found.</div>
                    ) : (
                      filteredCustomers.map((c) => {
                        const isSelected = String(c.id) === String(selectedCustomerId);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setSelectedCustomerId(c.id);
                              setCustomerSearch('');
                              setShowCustomerList(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? 'bg-purple-600/25 text-white font-semibold'
                                : 'text-slate-200 hover:bg-purple-500/15'
                            }`}
                          >
                            <span className="truncate">
                              {canViewFullCustomerBase
                                ? `${c.name} (${c.district} — ${c.sectorCategory})`
                                : `${c.name} — Account Holder: ${c.contactPerson || c.salesRep || 'N/A'}`}
                            </span>
                            {isSelected && <span className="text-[10px] text-emerald-400 font-bold shrink-0">SELECTED</span>}
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          {/* Core 4 Required Engineer Fields + Serial + Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Service Number *</label>
              <input
                type="text"
                required
                disabled={readOnly}
                value={serviceNumber}
                onChange={(e) => setServiceNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono text-sm text-cyan-300 focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Model Type *</label>
              <select
                disabled={readOnly}
                value={modelType}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-purple-500 focus:outline-none"
              >
                {ANALYZER_MODELS.map((m) => (
                  <option key={m.id} value={m.name}>{m.name} ({m.category})</option>
                ))}
                <option value="__CUSTOM__">+ Other / Custom Model</option>
              </select>
            </div>

            {modelType === '__CUSTOM__' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Custom Model Name *</label>
                <input
                  type="text"
                  required
                  disabled={readOnly}
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="Enter analyzer model"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Serial Number</label>
                <input
                  type="text"
                  disabled={readOnly}
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  placeholder="e.g. SN-SEL-202601"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-purple-400" /> Service Date *
              </label>
              <input
                type="date"
                required
                disabled={readOnly}
                value={serviceDate}
                onChange={(e) => handleServiceDateChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">PM Cycle Interval</label>
              <select
                disabled={readOnly}
                value={intervalDays}
                onChange={(e) => handleIntervalChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
              >
                <option value={30}>30 Days (Monthly)</option>
                <option value={90}>90 Days (Quarterly)</option>
                <option value={120}>120 Days (4 Months)</option>
                <option value={180}>180 Days (Bi-Annual)</option>
                <option value={365}>365 Days (Annual)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-300 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" /> Next Service Date *
              </label>
              <input
                type="date"
                required
                disabled={readOnly}
                value={nextServiceDate}
                onChange={(e) => setNextServiceDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/40 text-sm text-emerald-300 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Service Type</label>
              <select
                disabled={readOnly}
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
              >
                {SERVICE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Assigned Engineer</label>
              <select
                disabled={readOnly}
                value={engineerName}
                onChange={(e) => setEngineerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
              >
                {ENGINEERS.map((eng) => (
                  <option key={eng.id} value={eng.name}>{eng.name} — {eng.role} {eng.empNo !== "-" ? `(#${eng.empNo})` : ""}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
              <select
                disabled={readOnly}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
              >
                <option value="Completed">Completed</option>
                <option value="Scheduled">Scheduled</option>
                <option value="In Progress">In Progress</option>
                <option value="Parts Pending">Parts Pending</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
          </div>

          {/* Checklist */}
          {checklist.length > 0 && (
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/30">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                Analyzer Preventive Maintenance Checklist
              </div>
              <div className="space-y-2">
                {checklist.map((item, idx) => (
                  <button
                    type="button"
                    key={idx}
                    disabled={readOnly}
                    onClick={() => {
                      const next = [...checklist];
                      next[idx] = { ...next[idx], done: !next[idx].done };
                      setChecklist(next);
                    }}
                    className="w-full flex items-center gap-2.5 text-left text-xs text-slate-200 hover:text-white cursor-pointer"
                  >
                    {item.done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                    <span className={item.done ? 'line-through text-slate-400' : ''}>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Parts & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Parts Replaced / Consumables</label>
              <input
                type="text"
                disabled={readOnly}
                value={partsReplaced}
                onChange={(e) => setPartsReplaced(e.target.value)}
                placeholder="e.g. Tubing kit, Halogen lamp, O-ring"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
              />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2.5 text-xs font-medium text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={readOnly}
                  checked={customerSignOff}
                  onChange={(e) => setCustomerSignOff(e.target.checked)}
                  className="w-4 h-4 accent-purple-500 rounded"
                />
                Lab In-Charge Digital Sign-Off Verified
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Engineer Technical Notes</label>
            <textarea
              rows={2}
              disabled={readOnly}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Calibration results, QC status, LIS bridge verification..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2 border-t border-slate-800 no-print">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            {!readOnly && (
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-xs font-semibold text-white shadow-lg shadow-purple-600/25 cursor-pointer"
              >
                Save Service Record
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};