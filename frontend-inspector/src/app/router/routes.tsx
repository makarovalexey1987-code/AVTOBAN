import { lazy, Suspense } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { FullPageSpinner, Layout, ErrorBoundary } from '@/shared/ui';

const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const ObjectsPage = lazy(() =>
  import('@/features/objects/pages/ObjectsPage').then((m) => ({ default: m.ObjectsPage }))
);
const ObjectDetailPage = lazy(() =>
  import('@/features/objects/pages/ObjectDetailPage').then((m) => ({ default: m.ObjectDetailPage }))
);
const ObjectCreatePage = lazy(() =>
  import('@/features/objects/pages/ObjectCreatePage').then((m) => ({ default: m.ObjectCreatePage }))
);
const ObjectEditPage = lazy(() =>
  import('@/features/objects/pages/ObjectEditPage').then((m) => ({ default: m.ObjectEditPage }))
);

const DefectsPage = lazy(() =>
  import('@/features/defects/pages/DefectsPage').then((m) => ({ default: m.DefectsPage }))
);
const DefectDetailPage = lazy(() =>
  import('@/features/defects/pages/DefectDetailPage').then((m) => ({ default: m.DefectDetailPage }))
);
const DefectCreatePage = lazy(() =>
  import('@/features/defects/pages/DefectCreatePage').then((m) => ({ default: m.DefectCreatePage }))
);
const DefectEditPage = lazy(() =>
  import('@/features/defects/pages/DefectEditPage').then((m) => ({ default: m.DefectEditPage }))
);

const ReportsPage = lazy(() =>
  import('@/features/reports/pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const ReportHistoryPage = lazy(() =>
  import('@/features/reports/pages/ReportHistoryPage').then((m) => ({ default: m.ReportHistoryPage }))
);

const AnalyticsPage = lazy(() =>
  import('@/features/analytics/pages').then((m) => ({ default: m.AnalyticsPage }))
);

const NotificationsPage = lazy(() =>
  import('@/features/notifications/pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
);
const NotificationSettingsPage = lazy(() =>
  import('@/features/notifications/pages/NotificationSettingsPage').then((m) => ({
    default: m.NotificationSettingsPage,
  }))
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const InspectionsPage = lazy(() =>
  import('@/features/inspections/pages/InspectionsPage').then((m) => ({
    default: m.InspectionsPage,
  }))
);
const InspectionDetailPage = lazy(() =>
  import('@/features/inspections/pages/InspectionDetailPage').then((m) => ({
    default: m.InspectionDetailPage,
  }))
);
const InspectionCreatePage = lazy(() =>
  import('@/features/inspections/pages/InspectionCreatePage').then((m) => ({
    default: m.InspectionCreatePage,
  }))
);
const InspectionEditPage = lazy(() =>
  import('@/features/inspections/pages/InspectionEditPage').then((m) => ({
    default: m.InspectionEditPage,
  }))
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
      { path: 'objects', element: <LazyLoad><ObjectsPage /></LazyLoad> },
      { path: 'objects/new', element: <LazyLoad><ObjectCreatePage /></LazyLoad> },
      { path: 'objects/:id', element: <LazyLoad><ObjectDetailPage /></LazyLoad> },
      { path: 'objects/:id/edit', element: <LazyLoad><ObjectEditPage /></LazyLoad> },
      { path: 'defects', element: <LazyLoad><DefectsPage /></LazyLoad> },
      { path: 'defects/new', element: <LazyLoad><DefectCreatePage /></LazyLoad> },
      { path: 'defects/:id', element: <LazyLoad><DefectDetailPage /></LazyLoad> },
      { path: 'defects/:id/edit', element: <LazyLoad><DefectEditPage /></LazyLoad> },
      { path: 'reports', element: <LazyLoad><ReportsPage /></LazyLoad> },
      { path: 'reports/new', element: <LazyLoad><ReportsPage /></LazyLoad> },
      { path: 'reports/history', element: <LazyLoad><ReportHistoryPage /></LazyLoad> },
      { path: 'analytics', element: <LazyLoad><AnalyticsPage /></LazyLoad> },
      { path: 'notifications', element: <LazyLoad><NotificationsPage /></LazyLoad> },
      { path: 'notifications/settings', element: <LazyLoad><NotificationSettingsPage /></LazyLoad> },
      { path: 'settings', element: <LazyLoad><SettingsPage /></LazyLoad> },
      { path: 'inspections', element: <LazyLoad><InspectionsPage /></LazyLoad> },
      { path: 'inspections/new', element: <LazyLoad><InspectionCreatePage /></LazyLoad> },
      { path: 'inspections/:id/edit', element: <LazyLoad><InspectionEditPage /></LazyLoad> },
      { path: 'inspections/:id', element: <LazyLoad><InspectionDetailPage /></LazyLoad> },
    ],
  },
  {
    path: 'login',
    element: (
      <LazyLoad>
        <LoginPage />
      </LazyLoad>
    ),
  },
  {
    path: '*',
    element: (
      <LazyLoad>
        <NotFoundPage />
      </LazyLoad>
    ),
  },
];
