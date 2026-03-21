import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AppLayout, FullPageSpinner, ErrorBoundary } from '@/shared/ui';

const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const AdminDashboardPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.AdminDashboardPage }))
);
const UsersPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.UsersPage }))
);
const UserDetailPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.UserDetailPage }))
);
const UserCreatePage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.UserCreatePage }))
);
const UserEditPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.UserEditPage }))
);
const DictionariesPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.DictionariesPage }))
);
const DeadlinesPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.DeadlinesPage }))
);
const ImportPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.ImportPage }))
);
const ExportPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.ExportPage }))
);
const AuditPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.AuditPage }))
);
const SettingsPage = lazy(() =>
  import('@/features/admin').then((m) => ({ default: m.SettingsPage }))
);

function LazyLoad({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<FullPageSpinner />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LazyLoad><LoginPage /></LazyLoad>} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<LazyLoad><AdminDashboardPage /></LazyLoad>} />
        <Route path="users" element={<LazyLoad><UsersPage /></LazyLoad>} />
        <Route path="users/new" element={<LazyLoad><UserCreatePage /></LazyLoad>} />
        <Route path="users/:id" element={<LazyLoad><UserDetailPage /></LazyLoad>} />
        <Route path="users/:id/edit" element={<LazyLoad><UserEditPage /></LazyLoad>} />
        <Route path="dictionaries" element={<LazyLoad><DictionariesPage /></LazyLoad>} />
        <Route path="deadlines" element={<LazyLoad><DeadlinesPage /></LazyLoad>} />
        <Route path="import" element={<LazyLoad><ImportPage /></LazyLoad>} />
        <Route path="export" element={<LazyLoad><ExportPage /></LazyLoad>} />
        <Route path="audit" element={<LazyLoad><AuditPage /></LazyLoad>} />
        <Route path="settings" element={<LazyLoad><SettingsPage /></LazyLoad>} />
      </Route>
      <Route path="*" element={<LazyLoad><NotFoundPage /></LazyLoad>} />
    </Routes>
  );
}
