import { Button, Spinner } from '@/shared/ui';
import { downloadReport } from '../api';
import type { Report } from '../types';

interface ReportDownloadProps {
  report: Report;
}

export function ReportDownload({ report }: ReportDownloadProps) {
  const handleDownload = async () => {
    try {
      const blob = await downloadReport(report.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `report_${report.code}.${report.format.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getStatusColor = (status: Report['status']): string => {
    switch (status) {
      case 'COMPLETED':
        return 'text-success-600 dark:text-success-400';
      case 'FAILED':
        return 'text-danger-600 dark:text-danger-400';
      case 'GENERATING':
        return 'text-warning-600 dark:text-warning-400';
      default:
        return 'text-secondary-600 dark:text-secondary-400';
    }
  };

  const getStatusText = (status: Report['status']): string => {
    switch (status) {
      case 'PENDING':
        return 'Ожидание';
      case 'GENERATING':
        return 'Генерация';
      case 'COMPLETED':
        return 'Готов';
      case 'FAILED':
        return 'Ошибка';
      default:
        return status;
    }
  };

  return (
    <div className="flex items-center gap-4 p-4 bg-[rgb(var(--color-surface))]/50 rounded-lg border border-[rgb(var(--color-border))]">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${getStatusColor(report.status)}`}>
            {getStatusText(report.status)}
          </span>
          {(report.status === 'PENDING' || report.status === 'GENERATING') && (
            <Spinner className="w-4 h-4" />
          )}
        </div>
        {report.file_size && (
          <span className="text-xs text-secondary-500 dark:text-secondary-400">
            {formatFileSize(report.file_size)}
          </span>
        )}
        {report.error_message && (
          <p className="text-sm text-danger-600 dark:text-danger-400 mt-1">
            {report.error_message}
          </p>
        )}
      </div>

      <Button
        onClick={handleDownload}
        disabled={report.status !== 'COMPLETED'}
        size="sm"
      >
        Скачать
      </Button>
    </div>
  );
}
