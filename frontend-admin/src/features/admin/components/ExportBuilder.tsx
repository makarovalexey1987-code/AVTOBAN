import { useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { Button, Input, Card, CardHeader, CardTitle, CardContent, Badge } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useCreateExport, useExportJobs, useDownloadExport } from '../hooks';
import type { ExportFilters, ExportJob } from '../types';

type ExportType = 'objects' | 'defects' | 'inspections' | 'users' | 'audit-logs';
type ExportFormat = 'xlsx' | 'csv';

const EXPORT_TYPES: { value: ExportType; label: string }[] = [
  { value: 'objects', label: 'Объекты' },
  { value: 'defects', label: 'Дефекты' },
  { value: 'inspections', label: 'Осмотры' },
  { value: 'users', label: 'Пользователи' },
  { value: 'audit-logs', label: 'Журнал аудита' },
];

const EXPORT_TYPE_LABELS: Record<ExportJob['export_type'], string> = {
  objects: 'Объекты',
  defects: 'Дефекты',
  inspections: 'Осмотры',
  contractors: 'Подрядчики',
  users: 'Пользователи',
  'audit-logs': 'Журнал аудита',
};

const EXPORT_FORMATS: { value: ExportFormat; label: string; icon: typeof FileSpreadsheet }[] = [
  { value: 'xlsx', label: 'Excel', icon: FileSpreadsheet },
  { value: 'csv', label: 'CSV', icon: FileText },
];

export function ExportBuilder() {
  const [exportType, setExportType] = useState<ExportType>('objects');
  const [format, setFormat] = useState<ExportFormat>('xlsx');
  const [filters, setFilters] = useState<ExportFilters>({
    date_from: '',
    date_to: '',
  });

  const createExport = useCreateExport();
  const { data: exportJobs, isLoading: jobsLoading } = useExportJobs();
  const downloadExport = useDownloadExport();

  const handleExport = async () => {
    await createExport.mutateAsync({
      exportType,
      filters,
      format,
    });
  };

  const handleDownload = (job: ExportJob) => {
    downloadExport.mutate({
      id: job.id,
      filename: `${job.export_type}_${job.code}.${job.format}`,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">Готов</Badge>;
      case 'processing':
        return <Badge variant="warning">Обработка</Badge>;
      case 'pending':
        return <Badge variant="secondary">В очереди</Badge>;
      case 'failed':
        return <Badge variant="error">Ошибка</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Создать экспорт</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
              Тип данных
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {EXPORT_TYPES.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setExportType(type.value)}
                  className={cn(
                    'rounded-lg border px-4 py-2 text-sm transition-colors',
                    exportType === type.value
                      ? 'border-[rgb(var(--color-primary))] bg-[rgb(var(--color-primary))]/10 text-[rgb(var(--color-primary))]'
                      : 'border-[rgb(var(--color-border))] hover:bg-[rgb(var(--color-bg-secondary))]'
                  )}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
              Формат
            </label>
            <div className="flex gap-2">
              {EXPORT_FORMATS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFormat(f.value)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors',
                    format === f.value
                      ? 'border-[rgb(var(--color-primary))] bg-[rgb(var(--color-primary))]/10 text-[rgb(var(--color-primary))]'
                      : 'border-[rgb(var(--color-border))] hover:bg-[rgb(var(--color-bg-secondary))]'
                  )}
                >
                  <f.icon className="h-4 w-4" />
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Дата с
              </label>
              <Input
                type="date"
                value={filters.date_from || ''}
                onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Дата по
              </label>
              <Input
                type="date"
                value={filters.date_to || ''}
                onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
              />
            </div>
          </div>

          <Button
            onClick={handleExport}
            disabled={createExport.isPending}
            className="w-full"
          >
            <Download className="mr-2 h-4 w-4" />
            {createExport.isPending ? 'Создание...' : 'Создать экспорт'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>История экспортов</CardTitle>
        </CardHeader>
        <CardContent>
          {jobsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
            </div>
          ) : exportJobs?.results.length === 0 ? (
            <p className="py-8 text-center text-[rgb(var(--color-text-secondary))]">
              Нет экспортов
            </p>
          ) : (
            <div className="space-y-3">
              {exportJobs?.results.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-4"
                >
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet className="h-8 w-8 text-[rgb(var(--color-text-secondary))]" />
                    <div>
                      <div className="font-medium text-[rgb(var(--color-text))]">
                        {EXPORT_TYPE_LABELS[job.export_type] ?? job.export_type}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
                        <span>{job.format.toUpperCase()}</span>
                        <span>{formatFileSize(job.file_size)}</span>
                        <span>
                          {new Date(job.created_at).toLocaleString('ru-RU', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(job.status)}
                    {job.status === 'completed' && job.file && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(job)}
                        disabled={downloadExport.isPending}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
