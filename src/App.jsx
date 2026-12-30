import React, { useState, useEffect, useMemo } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { DashboardView } from './components/DashboardView';
import { ServiceRegistryView } from './components/ServiceRegistryView';
import { CustomerBaseView } from './components/CustomerBaseView';
import { SriLankaMapView } from './components/SriLankaMapView';
import { SecurityAuditView } from './components/SecurityAuditView';
import { ServiceModal } from './components/ServiceModal';
import { AiBotDrawer } from './components/AiBotDrawer';
import { Toast } from './components/Toast';

import { loadEmbeddedCustomers, fetchLiveMedicconCustomers } from './lib/customerLoader';
import { loadServiceRecords, saveServiceRecords, getServiceUrgency } from './lib/serviceStore';
import { getAuditLogs, recordAuditEvent, clearAuditLogs } from './lib/security';

export default function App() {
  const [user, setUser] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [privacyMode, setPrivacyMode] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const [customers, setCustomers] = useState(() => loadEmbeddedCustomers());
  const [serviceRecords, setServiceRecords] = useState(() => loadServiceRecords(loadEmbeddedCustomers()));
  const [auditLogs, setAuditLogs] = useState(() => getAuditLogs());

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [preselectedCustomer, setPreselectedCustomer] = useState(null);
  const [focusedMapCustomer, setFocusedMapCustomer] = useState(null);

  useEffect(() => {
    saveServiceRecords(serviceRecords);
  }, [serviceRecords]);

  useEffect(() => {
    document.body.setAttribute('data-allow-print', user?.permissions?.canPrint ? 'true' : 'false');
    if (user && !user.permissions?.canViewFullCustomerBase && activeTab === 'customers') {
      setActiveTab('dashboard');
    }
  }, [user, activeTab]);

  const overdueCount = useMemo(
    () => serviceRecords.filter((r) => getServiceUrgency(r).code === 'OVERDUE').length,
    [serviceRecords]
  );

  const logEvent = (action, target, details = '') => {
    const updated = recordAuditEvent({
      actor: user?.displayName || 'System',
      role: user?.role || 'SYSTEM',
      action,
      target,
      details
    });
    setAuditLogs(updated);
  };

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    setIsLocked(false);
    if (!loggedUser.permissions.canUnmaskPII) {
      setPrivacyMode(true);
    }
    const updated = recordAuditEvent({
      actor: loggedUser.displayName,
      role: loggedUser.role,
      action: isLocked ? 'SESSION_UNLOCK' : 'AUTH_LOGIN',
      target: 'Service Portal',
      details: 'Authenticated via RBAC PIN'
    });
    setAuditLogs(updated);
  };

  const handleSaveService = (record) => {
    setServiceRecords((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      if (exists) {
        return prev.map((r) => (r.id === record.id ? record : r));
      }
      return [record, ...prev];
    });
    logEvent(editingRecord ? 'SERVICE_UPDATED' : 'SERVICE_CREATED', record.serviceNumber, `${record.customerName} (${record.modelType})`);
    showToast(editingRecord ? `Updated ${record.serviceNumber}` : `Saved ${record.serviceNumber} for ${record.customerName}`);
    setIsModalOpen(false);
    setEditingRecord(null);
    setPreselectedCustomer(null);
  };

  const handleDeleteService = (id) => {
    const target = serviceRecords.find((r) => r.id === id);
    setServiceRecords((prev) => prev.filter((r) => r.id !== id));
    logEvent('SERVICE_DELETED', target?.serviceNumber || id, target?.customerName || '');
    showToast(`Deleted ${target?.serviceNumber || 'service log'}`, 'error');
  };

  const handleSyncLiveApi = async (endpoint, token) => {
    const live = await fetchLiveMedicconCustomers(endpoint, token);
    if (live.length > 0) {
      setCustomers(live);
      logEvent('API_SYNC', endpoint, `Loaded ${live.length} live customers`);
    }
    return live.length;
  };

  if (!user || isLocked) {
    return (
      <LoginScreen
        isLockScreen={isLocked}
        lockedUser={user}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-[#070a14] text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        overdueCount={overdueCount}
        customerCount={customers.length}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onToggleAiBot={() => setIsAiOpen(true)}
        onLogout={() => {
          logEvent('AUTH_LOGOUT', 'Service Portal');
          setUser(null);
        }}
      />

      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <Header
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          privacyMode={privacyMode}
        canViewFullCustomerBase={Boolean(user?.permissions?.canViewFullCustomerBase)}
          setPrivacyMode={(val) => {
            setPrivacyMode(val);
            logEvent('PRIVACY_TOGGLE', val ? 'PII_MASKED' : 'PII_UNMASKED');
          }}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          user={user}
          onLockSession={() => {
            logEvent('SESSION_LOCKED', 'Service Portal');
            setIsLocked(true);
          }}
          onOpenNewService={() => {
            setEditingRecord(null);
            setPreselectedCustomer(null);
            setIsModalOpen(true);
          }}
          onToggleAiBot={() => setIsAiOpen((o) => !o)}
          onToggleMobileMenu={() => setIsMobileMenuOpen((o) => !o)}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              customers={customers}
              serviceRecords={serviceRecords}
              onNavigate={setActiveTab}
              onOpenNewService={() => {
                setEditingRecord(null);
                setPreselectedCustomer(null);
                setIsModalOpen(true);
              }}
              onSelectRecord={(rec) => {
                setEditingRecord(rec);
                setIsModalOpen(true);
              }}
            />
          )}

          {activeTab === 'services' && (
            <ServiceRegistryView
              serviceRecords={serviceRecords}
              searchTerm={searchTerm}
              user={user}
              onOpenNewService={() => {
                setEditingRecord(null);
                setPreselectedCustomer(null);
                setIsModalOpen(true);
              }}
              onEditRecord={(rec) => {
                setEditingRecord(rec);
                setIsModalOpen(true);
              }}
              onDeleteRecord={handleDeleteService}
              onAuditExport={(count) => logEvent('EXPORT_EXCEL', 'Service Registry', `${count} rows exported`)}
            />
          )}

          {activeTab === 'customers' && user?.permissions?.canViewFullCustomerBase && (
            <CustomerBaseView
              customers={customers}
              serviceRecords={serviceRecords}
              searchTerm={searchTerm}
              privacyMode={privacyMode}
        canViewFullCustomerBase={Boolean(user?.permissions?.canViewFullCustomerBase)}
              user={user}
              onLogServiceForCustomer={(cust) => {
                setEditingRecord(null);
                setPreselectedCustomer(cust);
                setIsModalOpen(true);
              }}
              onLocateOnMap={(cust) => {
                setFocusedMapCustomer(cust);
                setActiveTab('map');
              }}
            />
          )}

          {activeTab === 'map' && (
            <SriLankaMapView
              customers={customers}
              serviceRecords={serviceRecords}
              privacyMode={privacyMode}
        canViewFullCustomerBase={Boolean(user?.permissions?.canViewFullCustomerBase)}
              user={user}
              focusedCustomer={focusedMapCustomer}
              onClearFocusedCustomer={() => setFocusedMapCustomer(null)}
              onLogServiceForCustomer={(cust) => {
                setEditingRecord(null);
                setPreselectedCustomer(cust);
                setIsModalOpen(true);
              }}
            />
          )}

          {activeTab === 'security' && (
            <SecurityAuditView
              user={user}
              auditLogs={auditLogs}
              serviceRecords={serviceRecords}
              privacyMode={privacyMode}
        canViewFullCustomerBase={Boolean(user?.permissions?.canViewFullCustomerBase)}
              setPrivacyMode={setPrivacyMode}
              onClearAuditLogs={() => setAuditLogs(clearAuditLogs())}
              onSyncLiveApi={handleSyncLiveApi}
            />
          )}
        </main>
        <footer className="px-6 py-3 border-t border-slate-800/60 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2 no-print">
          <span>© 2026 DU Works. All Rights Reserved.</span>
          <span>Proprietary Enterprise Software</span>
        </footer>
      </div>

      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onToggleAiBot={() => setIsAiOpen(true)}
        canViewCustomers={Boolean(user?.permissions?.canViewFullCustomerBase)}
      />

      <ServiceModal
        key={editingRecord?.id || preselectedCustomer?.id || (isModalOpen ? 'new' : 'closed')}
        isOpen={isModalOpen}
        onClose={() => {
          showToast(editingRecord ? `Updated ${record.serviceNumber}` : `Saved ${record.serviceNumber} for ${record.customerName}`);
    setIsModalOpen(false);
          setEditingRecord(null);
          setPreselectedCustomer(null);
        }}
        onSave={handleSaveService}
        customers={customers}
        existingRecords={serviceRecords}
        editingRecord={editingRecord}
        preselectedCustomer={preselectedCustomer}
        readOnly={!user?.permissions?.canEdit}
        canPrint={Boolean(user?.permissions?.canPrint)}
        canViewFullCustomerBase={Boolean(user?.permissions?.canViewFullCustomerBase)}
      />

      <AiBotDrawer
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        customers={customers}
        serviceRecords={serviceRecords}
        privacyMode={privacyMode}
        canViewFullCustomerBase={Boolean(user?.permissions?.canViewFullCustomerBase)}
        onNavigate={setActiveTab}
        onSelectCustomerForMap={(cust) => {
          setFocusedMapCustomer(cust);
          setActiveTab('map');
        }}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}