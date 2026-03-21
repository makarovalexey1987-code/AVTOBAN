import { FileText, Download, RefreshCw } from 'lucide-react';
import { Button, Card } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/formatters';
import type { InspectionAct } from '../types';

interface InspectionActPreviewProps {
  act?: InspectionAct;
  canGenerate?: boolean;
  onGenerate?: () => void;
  onDownload?: () => void;
  isGenerating?: boolean;
  isDownloading?: boolean;
}

export function InspectionActPreview({
  act,
  canGenerate = false,
  onGenerate,
  onDownload,
  isGenerating,
  isDownloading,
}: InspectionActPreviewProps) {
  if (!act) {
    return (
      <Card>
        <div className="py-8 text-center">
          <FileText className="mx-auto mb-4 h-12 w-12 text-[rgb(var(--color-text-secondary))]" />
          <p className="mb-4 text-[rgb(var(--color-text-secondary))]">
            Акт осмотра не сформирован
          </p>
          {canGenerate && onGenerate && (
            <Button onClick={onGenerate} disabled={isGenerating}>
              {isGenerating ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Формирование...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Сформировать акт
                </>
              )}
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/50">
            <FileText className="h-6 w-6 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-[rgb(var(--color-text))]">
              Акт осмотра {act.act_number}
            </h3>
            <p className="text-sm text-[rgb(var(--color-text-secondary))]">
              Дата акта: {act.act_date}
            </p>
            <p className="text-xs text-[rgb(var(--color-text-secondary))]">
              Сформирован: {formatDateTime(act.generated_at)}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {canGenerate && onGenerate && (
            <Button variant="outline" onClick={onGenerate} disabled={isGenerating}>
              {isGenerating ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          )}
          {onDownload && (
            <Button onClick={onDownload} disabled={isDownloading}>
              {isDownloading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Загрузка...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Скачать
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-soft))]/70 p-4">
        <p className="text-sm text-[rgb(var(--color-text-secondary))]">
          Предварительный просмотр документа недоступен. Скачайте файл для просмотра.
        </p>
      </div>
    </Card>
  );
}
