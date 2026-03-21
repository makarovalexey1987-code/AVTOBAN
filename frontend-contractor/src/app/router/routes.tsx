import { lazy, Suspense } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { FullPageSpinner, Layout, ErrorBoundary } from '@/shared/ui';

const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const DashboardPage = lazy(() =>
  import('@/features/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);

const DefectsPage = lazy(() =>
  import('@/features/defects/pages/DefectsPage').then((m) => ({ default: m.DefectsPage }))
);
const DefectDetailPage = lazy(() =>
  import('@/features/defects/pages/DefectDetailPage').then((m) => ({ default: m.DefectDetailPage }))
);

const InspectionsPage = lazy(() =>
  import('@/features/inspections/pages/InspectionsPage').then((m) => ({ default: m.InspectionsPage }))
);
const InspectionDetailPage = lazy(() =>
  import('@/features/inspections/pages/InspectionDetailPage').then((m) => ({ default: m.InspectionDetailPage }))
);

const NotificationsPage = lazy(() =>
  import('@/features/notifications/pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);

function LazyLoad({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<FullPageSpinner />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

export const routes: RouteObject[] = [
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <LazyLoad><DashboardPage /></LazyLoad> },
      { path: 'defects', element: <LazyLoad><DefectsPage /></LazyLoad> },
      { path: 'defects/:id', element: <LazyLoad><DefectDetailPage /></LazyLoad> },
      { path: 'inspections', element: <LazyLoad><InspectionsPage /></LazyLoad> },
      { path: 'inspections/:id', element: <LazyLoad><InspectionDetailPage /></LazyLoad> },
      { path: 'notifications', element: <LazyLoad><NotificationsPage /></LazyLoad> },
      { path: 'settings', element: <LazyLoad><SettingsPage /></LazyLoad> },
    ],
  },
  {
    path: 'login',
    element: <LazyLoad><LoginPage /></LazyLoad>,
  },
  {
    path: '*',
    element: <LazyLoad><NotFoundPage /></LazyLoad>,
  },
];
