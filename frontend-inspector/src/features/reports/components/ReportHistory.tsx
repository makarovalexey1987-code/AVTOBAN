import { Badge, Spinner } from '@/shared/ui';
import { useReports } from '../hooks';
import { ReportDownload } from './ReportDownload';
import type { Report } from '../types';

export function ReportHistory() {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useReports();

  const reports = data?.pages.flatMap((page) => page.results) ?? [];

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusVariant = (
    status: Report['status']
  ): 'success' | 'warning' | 'danger' | 'default' => {
    switch (status) {
      case 'COMPLETED':
        return 'success';
      case 'GENERATING':
      case 'PENDING':
        return 'warning';
      case 'FAILED':
        return 'danger';
      default:
        return 'default';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">
          История отчетов пуста
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
        История отчетов
      </h2>

      <div className="space-y-3">
        {reports.map((report) => (
          <div
            key={report.id}
            className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {report.report_type.name}
                  </span>
                  <Badge variant={getStatusVariant(report.status)}>
                    {report.status}
                  </Badge>
                  <Badge variant="default">{report.format}</Badge>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Код: {report.code}
                </p>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {formatDate(report.created_at)}
              </span>
            </div>

            <ReportDownload report={report} />

            {report.expires_at && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Доступен до: {formatDate(report.expires_at)}
              </p>
            )}
          </div>
        ))}
      </div>

      {hasNextPage && (
        <div className="flex justify-center pt-4">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
          >
            {isFetchingNextPage ? 'Загрузка...' : 'Загрузить еще'}
          </button>
        </div>
      )}
    </div>
  );
}
