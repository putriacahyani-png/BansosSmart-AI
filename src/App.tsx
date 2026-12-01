import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppShell } from './components/AppShell';
import { LoginPage } from './pages/LoginPage';
import { OperationalDashboardPage } from './pages/OperationalDashboardPage';
import { ApplicantsPage } from './pages/ApplicantsPage';
import { SubmissionDetailPage } from './pages/SubmissionDetailPage';
import { NewSubmissionPage } from './pages/NewSubmissionPage';
import { AnalysisRecommendationPage } from './pages/AnalysisRecommendationPage';
import { VerificationTasksPage } from './pages/VerificationTasksPage';
import { VerificationFormPage } from './pages/VerificationFormPage';
import { DecisionPage } from './pages/DecisionPage';
import { CriteriaWeightsPage } from './pages/CriteriaWeightsPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { ExecutiveDashboardPage } from './pages/ExecutiveDashboardPage';
import { AdminRegionsPage, AdminUsersPage, NotificationsPage, ProfilePage } from './pages/MiscPages';

function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: string[];
}) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-on-surface-variant">Memuat sesi...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <AppShell>
        <div role="alert" className="rounded-md border border-amber-300 bg-warning-container p-6 text-on-warning-container">
          <h2 className="text-lg font-bold">Akses Dibatasi</h2>
          <p className="mt-1 text-sm">
            Peran Anda ({user.roleLabel}) tidak memiliki kewenangan untuk mengakses halaman ini.
          </p>
        </div>
      </AppShell>
    );
  }
  return <AppShell>{children}</AppShell>;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  const map: Record<string, string> = {
    operator: '/dashboard',
    verifikator: '/verifications',
    validator: '/decisions/BS-2026-00802',
    admin: '/admin/criteria',
    pimpinan: '/executive',
    auditor: '/admin/audit-logs',
  };
  return <Navigate to={map[user.role] || '/dashboard'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<HomeRedirect />} />

          <Route path="/dashboard" element={<ProtectedRoute><OperationalDashboardPage /></ProtectedRoute>} />
          <Route path="/applicants" element={<ProtectedRoute><ApplicantsPage /></ProtectedRoute>} />
          <Route path="/submissions/new" element={<ProtectedRoute roles={['operator', 'admin']}><NewSubmissionPage /></ProtectedRoute>} />
          <Route path="/submissions/:id" element={<ProtectedRoute><SubmissionDetailPage /></ProtectedRoute>} />
          <Route path="/analysis/:id" element={<ProtectedRoute><AnalysisRecommendationPage /></ProtectedRoute>} />
          <Route path="/verifications" element={<ProtectedRoute roles={['verifikator', 'admin', 'validator']}><VerificationTasksPage /></ProtectedRoute>} />
          <Route path="/verifications/:taskId" element={<ProtectedRoute roles={['verifikator', 'admin']}><VerificationFormPage /></ProtectedRoute>} />
          <Route path="/decisions/:id" element={<ProtectedRoute roles={['validator', 'admin']}><DecisionPage /></ProtectedRoute>} />

          <Route path="/admin/criteria" element={<ProtectedRoute roles={['admin']}><CriteriaWeightsPage /></ProtectedRoute>} />
          <Route path="/admin/audit-logs" element={<ProtectedRoute roles={['admin', 'auditor']}><AuditLogPage /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
          <Route path="/admin/regions" element={<ProtectedRoute roles={['admin']}><AdminRegionsPage /></ProtectedRoute>} />

          <Route path="/executive" element={<ProtectedRoute roles={['pimpinan', 'admin', 'auditor']}><ExecutiveDashboardPage /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
