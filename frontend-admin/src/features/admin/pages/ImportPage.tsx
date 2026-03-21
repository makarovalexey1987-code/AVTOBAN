import { useState } from 'react';
import { Layout } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { ImportWizard } from '../components';
import { useImportJobs } from '../hooks';
import { Badge, Button, Card, CardHeader, CardTitle, CardContent } from '@/shared/ui';
import { FileSpreadsheet, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export function ImportPage() {
  const [activeTab, setActiveTab] = useState<'wizard' | 'history'>('wizard');
  const [page, setPage] = useState(1);

  const { data: importJobs, isLoading } = useImportJobs(page);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'processing':
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">Завершен</Badge>;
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

  return (
    <Layout
      title="Импорт данных"
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Импорт' },
      ]}
    >
      <div className="space-y-6">
        <div className="border-b border-[rgb(var(--color-border))]">
          <nav className="-mb-px flex gap-4">
            <button
              onClick={() => setActiveTab('wizard')}
              className={cn(
                'border-b-2 px-1 py-3 text-sm font-medium transition-colors',
                activeTab === 'wizard'
                  ? 'border-[rgb(var(--color-primary))] text-[rgb(var(--color-primary))]'
                  : 'border-transparent text-[rgb(var(--color-text-secondary))] hover:border-[rgb(var(--color-border))] hover:text-[rgb(var(--color-text))]'
              )}
            >
              Новый импорт
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={cn(
                'border-b-2 px-1 py-3 text-sm font-medium transition-colors',
                activeTab === 'history'
                  ? 'border-[rgb(var(--color-primary))] text-[rgb(var(--color-primary))]'
                  : 'border-transparent text-[rgb(var(--color-text-secondary))] hover:border-[rgb(var(--color-border))] hover:text-[rgb(var(--color-text))]'
              )}
            >
              История импортов
            </button>
          </nav>
        </div>

        {activeTab === 'wizard' ? (
          <Card>
            <CardContent className="pt-6">
              <ImportWizard />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>История импортов</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
                </div>
              ) : importJobs?.results.length === 0 ? (
                <p className="py-8 text-center text-[rgb(var(--color-text-secondary))]">
                  Нет импортов
                </p>
              ) : (
                <div className="space-y-4">
                  {importJobs?.results.map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-4"
                    >
                      <div className="flex items-center gap-4">
                        {getStatusIcon(job.status)}
                        <div>
                          <div className="flex items-center gap-2">
                            <FileSpreadsheet className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
                            <span className="font-medium text-[rgb(var(--color-text))]">
                              {job.file_name}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-4 text-sm text-[rgb(var(--color-text-secondary))]">
                            <span>{job.import_type}</span>
                            <span>
                              {new Date(job.created_at).toLocaleString('ru-RU')}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right text-sm">
                          <div className="text-[rgb(var(--color-text))]">
                            {job.success_rows} / {job.total_rows}
                          </div>
                          {job.error_rows > 0 && (
                            <div className="text-red-500">
                              {job.error_rows} ошибок
                            </div>
                          )}
                        </div>
                        {getStatusBadge(job.status)}
                      </div>
                    </div>
                  ))}

                  {importJobs && importJobs.count > 20 && (
                    <div className="flex items-center justify-between pt-4 border-t border-[rgb(var(--color-border))]">
                      <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Показано {importJobs.results.length} из {importJobs.count}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={page === 1}
                          onClick={() => setPage((p) => p - 1)}
                        >
                          Назад
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!importJobs.next}
                          onClick={() => setPage((p) => p + 1)}
                        >
                          Далее
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
