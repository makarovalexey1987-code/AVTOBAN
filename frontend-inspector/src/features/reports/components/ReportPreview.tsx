import { Button } from '@/shared/ui';
import type { ReportFilters, ReportFormat } from '../types';
import type { ReportGenerationType } from '../hooks';

interface ReportPreviewProps {
  reportType: ReportGenerationType;
  filters: ReportFilters;
  format: ReportFormat;
  selectedFields: string[];
  onGenerate: () => void;
  onBack: () => void;
  isGenerating: boolean;
}

const REPORT_TYPE_NAMES: Record<ReportGenerationType, string> = {
  defects: 'Реестр дефектов',
  summary: 'Сводка по статусам',
  contractor: 'Отчет по подрядчику',
  overdue: 'Отчет по просрочкам',
  object: 'Отчет по объекту',
  warranty_cases: 'Гарантийные случаи',
  warranty_overdue: 'Просрочка по гарантии',
  contractor_rework: 'Доработка подрядчика',
};

const FORMAT_NAMES: Record<ReportFormat, string> = {
  XLSX: 'Excel (XLSX)',
  PDF: 'PDF',
  CSV: 'CSV',
};

export function ReportPreview({
  reportType,
  filters,
  format,
  selectedFields,
  onGenerate,
  onBack,
  isGenerating,
}: ReportPreviewProps) {
  const formatFilterValue = (key: string, value: unknown): string => {
    if (value === undefined || value === null || value === '') {
      return 'Не указано';
    }
    if (key === 'date_from' || key === 'date_to') {
      return new Date(value as string).toLocaleDateString('ru-RU');
    }
    return String(value);
  };

  const filterLabels: Record<string, string> = {
    date_from: 'Дата с',
    date_to: 'Дата по',
    object_id: 'Объект',
    contractor_id: 'Подрядчик',
    status: 'Статус',
    criticality: 'Критичность',
  };

  return (
    <div className="space-y-6 p-6 bg-[rgb(var(--color-surface))]/50 rounded-lg border border-[rgb(var(--color-border))]">
      <h3 className="text-xl font-semibold text-secondary-900 dark:text-secondary-100">
        Предпросмотр параметров отчета
      </h3>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 p-4 bg-secondary-100/30 dark:bg-secondary-800/50 rounded-lg">
          <div>
            <span className="text-sm text-secondary-500 dark:text-secondary-400">Тип отчета</span>
            <p className="font-medium text-secondary-900 dark:text-secondary-100">
              {REPORT_TYPE_NAMES[reportType]}
            </p>
          </div>
          <div>
            <span className="text-sm text-secondary-500 dark:text-secondary-400">Формат</span>
            <p className="font-medium text-secondary-900 dark:text-secondary-100">
              {FORMAT_NAMES[format]}
            </p>
          </div>
        </div>

        <div className="p-4 bg-secondary-100/30 dark:bg-secondary-800/50 rounded-lg">
          <h4 className="text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-3">
            Фильтры
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(filters).map(([key, value]) => (
              <div key={key}>
                <span className="text-xs text-secondary-500 dark:text-secondary-400">
                  {filterLabels[key] || key}
                </span>
                <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                  {formatFilterValue(key, value)}
                </p>
              </div>
            ))}
            {Object.keys(filters).length === 0 && (
              <p className="text-sm text-secondary-500 dark:text-secondary-400 col-span-full">
                Фильтры не применены
              </p>
            )}
          </div>
        </div>

        <div className="p-4 bg-secondary-100/30 dark:bg-secondary-800/50 rounded-lg">
          <h4 className="text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-3">
            Выбранные поля ({selectedFields.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {selectedFields.map((field) => (
              <span
                key={field}
                className="px-2 py-1 text-xs bg-accent-100 dark:bg-accent-900/50 text-accent-800 dark:text-accent-200 rounded"
              >
                {field}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-[rgb(var(--color-border))]">
        <Button variant="secondary" onClick={onBack} disabled={isGenerating}>
          Назад
        </Button>
        <Button onClick={onGenerate} disabled={isGenerating}>
          {isGenerating ? 'Генерация...' : 'Сгенерировать отчет'}
        </Button>
      </div>
    </div>
  );
}
