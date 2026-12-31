import React, { useEffect, useState } from 'react';
import { PanelLeftClose, PanelLeftOpen, Menu, X } from 'lucide-react';
import { Modal } from './components/shared/Modal';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { NewInvestigationPage } from './pages/NewInvestigationPage';
const InvestigationDetailPage = React.lazy(() => import('./pages/InvestigationDetailPage').then(module => ({default: module.InvestigationDetailPage})));
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DevPersonaModal } from './components/auth/DevPersonaModal';

export const WorkbenchLayout: React.FC = () => {
  const [menu, setMenu] = useState(false);
  const [compact,setCompact] = useState(false);
  const { sessionRevision } = useAuth();
  const { pathname } = useLocation();
  const isForm = ['/new', '/investigations/new'].includes(pathname);
  useEffect(() => {
    if (!menu || typeof matchMedia !== 'function') return;
    const desktop = matchMedia('(min-width: 1051px)');
    const closeOnDesktop = () => { if (desktop.matches) setMenu(false); };
    closeOnDesktop();
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [menu]);
  return (
    <div className="workbench-shell flex h-screen bg-canvas text-ink overflow-hidden font-sans">
      <div className="desktop-nav" data-compact={compact}><Sidebar /></div>
      {menu && <Modal drawer label="Workbench navigation" onClose={() => setMenu(false)}>
        <button className="drawer-close" aria-label="Close navigation" onClick={() => setMenu(false)}><X /></button>
        <div onClick={event => { if ((event.target as Element).closest('a')) setMenu(false); }}><Sidebar /></div>
      </Modal>}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="shell-header">
          <button className="rail-toggle" aria-label={compact?'Expand sidebar':'Collapse sidebar'} aria-expanded={!compact} onClick={()=>setCompact(!compact)}>
            {compact?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}
          </button><button className="mobile-menu" aria-label="Open navigation" aria-expanded={menu} onClick={() => setMenu(true)}><Menu size={19} /></button><Header /></div>
        <main id="workspace" className="flex-1 overflow-y-auto px-6 py-6 md:px-8 md:py-6">
          <Outlet key={isForm ? 'launch' : sessionRevision} />
        </main>
      </div>
      <DevPersonaModal />
    </div>
  );
};

export const AppContent: React.FC = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Dedicated Standalone Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Internal Forensic Workbench Shell */}
        <Route element={<WorkbenchLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/new" element={<NewInvestigationPage />} />
          <Route path="/investigations/new" element={<NewInvestigationPage />} />
          <Route path="/investigations/:id" element={<React.Suspense fallback={<p role="status">Opening dossier…</p>}><InvestigationDetailPage /></React.Suspense>} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/investigations" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback to Landing Page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
