import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';

const DashboardView = lazy(() => import('./DashboardView'));
const PaymentsView = lazy(() => import('./PaymentsView'));
const ConsumptionView = lazy(() => import('./ConsumptionView'));
const ForfaitsView = lazy(() => import('./ForfaitsView'));
const HistoryView = lazy(() => import('./HistoryView'));
const PmeZonesView = lazy(() => import('./PmeZonesView'));
const PmeSchedulesView = lazy(() => import('./PmeSchedulesView'));
const InterventionView = lazy(() => import('./InterventionView'));
const InterventionsListView = lazy(() => import('./InterventionsListView'));
const ManagerAlertsView = lazy(() => import('./ManagerAlertsView'));
const ManagerOutagesView = lazy(() => import('./ManagerOutagesView'));
const ManagerSubscribersView = lazy(() => import('./ManagerSubscribersView'));
const ManagerPaygView = lazy(() => import('./ManagerPaygView'));
const AuthorityImpactView = lazy(() => import('./AuthorityImpactView'));
const AuthorityExportView = lazy(() => import('./AuthorityExportView'));
const SettingsView = lazy(() => import('./SettingsView'));
const AlertsMapView = lazy(() => import('./AlertsMapView'));
const LoginView = lazy(() => import('./LoginView'));
const RegisterView = lazy(() => import('./RegisterView'));

// Beautiful loading fallback
function LoadingFallback() {
  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="text-center">
        <div className="mb-4 inline-flex h-16 w-16 animate-spin items-center justify-center rounded-full bg-gradient-to-r from-eim-primary to-blue-600">
          <Zap className="h-8 w-8 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-eim-text dark:text-white">Chargement...</h3>
        <p className="mt-1 text-sm text-eim-muted">Préparation de votre espace</p>
      </div>
    </div>
  );
}

export default function PageRouter() {
  const { authenticated } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname.toLowerCase();
    if (!authenticated && path !== '/login' && path !== '/register') {
      navigate('/login', { replace: true });
      return;
    }
    if (authenticated && (path === '/login' || path === '/register')) {
      navigate('/dashboard', { replace: true });
    }
  }, [authenticated, location.pathname, navigate]);

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<DashboardView />} />
        <Route path="/dashboard" element={<DashboardView />} />
        <Route path="/payments" element={<PaymentsView />} />
        <Route path="/consumption" element={<ConsumptionView />} />
        <Route path="/forfaits" element={<ForfaitsView />} />
        <Route path="/history" element={<HistoryView />} />
        <Route path="/pme-zones" element={<PmeZonesView />} />
        <Route path="/pme-schedules" element={<PmeSchedulesView />} />
        <Route path="/intervention" element={<InterventionView />} />
        <Route path="/interventions-list" element={<InterventionsListView />} />
        <Route path="/alerts-map" element={<AlertsMapView />} />
        <Route path="/alerts" element={<ManagerAlertsView />} />
        <Route path="/outages" element={<ManagerOutagesView />} />
        <Route path="/subscribers" element={<ManagerSubscribersView />} />
        <Route path="/payg" element={<ManagerPaygView />} />
        <Route path="/impact-report" element={<AuthorityImpactView />} />
        <Route path="/export-data" element={<AuthorityExportView />} />
        <Route path="/map" element={(
          <div className="card-eim">
            <h2 className="text-xl font-bold mb-2">Plan régional</h2>
            <iframe title="carte" className="w-full h-96 rounded-lg border border-eim-border" src="https://www.openstreetmap.org/export/embed.html?bbox=46.5,-19.5,48.0,-18.5&layer=mapnik" />
          </div>
        )} />
        <Route path="/settings" element={<SettingsView />} />
        <Route path="/login" element={<LoginView />} />
        <Route path="/register" element={<RegisterView />} />
        <Route path="*" element={<DashboardView />} />
      </Routes>
    </Suspense>
  );
}
