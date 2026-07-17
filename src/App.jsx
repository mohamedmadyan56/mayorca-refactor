import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';

const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Umrah = lazy(() => import('./pages/Umrah').then(m => ({ default: m.Umrah })));
const Hajj = lazy(() => import('./pages/Hajj').then(m => ({ default: m.Hajj })));
const Delegates = lazy(() => import('./pages/Delegates').then(m => ({ default: m.Delegates })));
const Reports = lazy(() => import('./pages/Reports').then(m => ({ default: m.Reports })));
const Tools = lazy(() => import('./pages/Tools').then(m => ({ default: m.Tools })));
const FlightRoutes = lazy(() => import('./pages/FlightRoutes').then(m => ({ default: m.FlightRoutes })));
const DelegateProfile = lazy(() => import('./pages/DelegateProfile').then(m => ({ default: m.DelegateProfile })));
const Contracts = lazy(() => import('./pages/Contracts').then(m => ({ default: m.Contracts })));
const Pilgrims = lazy(() => import('./pages/Pilgrims').then(m => ({ default: m.Pilgrims })));
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));
const EmployeeDetail = lazy(() => import('./pages/EmployeeDetail').then(m => ({ default: m.EmployeeDetail })));
const ExportTemplates = lazy(() => import('./pages/ExportTemplates').then(m => ({ default: m.ExportTemplates })));
const TemplateBuilder = lazy(() => import('./pages/TemplateBuilder').then(m => ({ default: m.TemplateBuilder })));

const PageLoader = () => <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-secondary)]" /></div>;

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <BrowserRouter>
      {!user ? <Login /> : (
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
          <Route path="umrah" element={<Suspense fallback={<PageLoader />}><Umrah /></Suspense>} />
          <Route path="hajj" element={<Suspense fallback={<PageLoader />}><Hajj /></Suspense>} />
          <Route path="pilgrims" element={<Suspense fallback={<PageLoader />}><Pilgrims /></Suspense>} />
          <Route path="delegates" element={<Suspense fallback={<PageLoader />}><Delegates /></Suspense>} />
          <Route path="delegates/:id" element={<Suspense fallback={<PageLoader />}><DelegateProfile /></Suspense>} />
          <Route path="flight-routes" element={<Suspense fallback={<PageLoader />}><FlightRoutes /></Suspense>} />
          <Route path="contracts" element={<Suspense fallback={<PageLoader />}><Contracts /></Suspense>} />
          <Route path="reports" element={<Suspense fallback={<PageLoader />}><Reports /></Suspense>} />
          <Route path="templates" element={<Suspense fallback={<PageLoader />}><ExportTemplates /></Suspense>} />
          <Route path="templates/:id" element={<Suspense fallback={<PageLoader />}><TemplateBuilder /></Suspense>} />
          <Route path="tools" element={<Suspense fallback={<PageLoader />}><Tools /></Suspense>} />
          <Route path="settings" element={<Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
          <Route path="employees/:id" element={<Suspense fallback={<PageLoader />}><EmployeeDetail /></Suspense>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      )}
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
