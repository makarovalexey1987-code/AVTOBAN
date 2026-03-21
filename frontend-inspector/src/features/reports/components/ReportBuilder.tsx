import { useState } from 'react';
import { Button, Card, CardHeader, CardTitle, CardContent } from '@/shared/ui';
import { useGenerateReport, useReportStatus, type ReportGenerationType } from '../hooks';
import { ReportFilters } from './ReportFilters';
import { ReportFieldSelector } from './ReportFieldSelector';
import { ReportPreview } from './ReportPreview';
import { ReportDownload } from './ReportDownload';
import type { ReportFilters as ReportFiltersType, ReportFormat } from '../types';

type BuilderStep = 'type' | 'filters' | 'fields' | 'preview' | 'result';

const REPORT_TYPES: { type: ReportGenerationType; name: string; description: string }[] = [
  { type: 'defects', name: 'Реестр дефектов', description: 'Полный список дефектов с фильтрацией' },
  { type: 'summary', name: 'Сводка по статусам', description: 'Агрегированная статистика по статусам' },
  { type: 'contractor', name: 'Отчет по подрядчику', description: 'Дефекты конкретного подрядчика' },
  { type: 'overdue', name: 'Отчет по просрочкам', description: 'Дефекты с нарушением сроков' },
  { type: 'object', name: 'Отчет по объекту', description: 'Все дефекты объекта' },
  { type: 'warranty_cases', name: 'Реестр гарантийных случаев', description: 'Все дефекты гарантийного контура' },
  { type: 'warranty_overdue', name: 'Просрочки по гарантиям', description: 'Гарантийные дефекты с нарушением сроков' },
  { type: 'contractor_rework', name: 'Рейтинг повторных дефектов', description: 'Подрядчики с повторяемостью гарантийных случаев' },
];

const FORMATS: { format: ReportFormat; name: string }[] = [
  { format: 'XLSX', name: 'Excel (XLSX)' },
  { format: 'PDF', name: 'PDF' },
  { format: 'CSV', name: 'CSV' },
];

const DEFAULT_FIELDS = ['code', 'title', 'object', 'category', 'criticality', 'status', 'detected_at'];

export function ReportBuilder() {
  const [step, setStep] = useState<BuilderStep>('type');
  const [reportType, setReportType] = useState<ReportGenerationType>('defects');
  const [format, setFormat] = useState<ReportFormat>('XLSX');
  const [filters, setFilters] = useState<ReportFiltersType>({});
  const [selectedFields, setSelectedFields] = useState<string[]>(DEFAULT_FIELDS);
  const [generatedReportId, setGeneratedReportId] = useState<number | null>(null);

  const generateMutation = useGenerateReport();
  const { data: generatedReport } = useReportStatus(generatedReportId ?? undefined);

  const handleSelectType = (type: ReportGenerationType) => {
    setReportType(type);
  };

  const handleSelectFormat = (fmt: ReportFormat) => {
    setFormat(fmt);
  };

  const handleGenerate = async () => {
    try {
      const result = await generateMutation.mutateAsync({
        type: reportType,
        filters,
        format,
        contractorId: filters.contractor_id,
        objectId: filters.object_id,
      });
      setGeneratedReportId(result.id);
      setStep('result');
    } catch (error) {
      console.error('Failed to generate report:', error);
    }
  };

  const handleReset = () => {
    setStep('type');
    setReportType('defects');
    setFormat('XLSX');
    setFilters({});
    setSelectedFields(DEFAULT_FIELDS);
    setGeneratedReportId(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Конструктор отчетов</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <div className="flex items-center gap-2">
            {['type', 'filters', 'fields', 'preview', 'result'].map((s, index) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === s
                      ? 'bg-accent-500 text-white'
                      : index < ['type', 'filters', 'fields', 'preview', 'result'].indexOf(step)
                      ? 'bg-success-600 text-white'
                      : 'bg-secondary-200 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300'
                  }`}
                >
                  {index + 1}
                </div>
                {index < 4 && (
                  <div
                    className={`w-12 h-0.5 ${
                      index < ['type', 'filters', 'fields', 'preview', 'result'].indexOf(step)
                        ? 'bg-success-600'
                        : 'bg-secondary-200 dark:bg-secondary-700'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {step === 'type' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100 mb-4">
                Выберите тип отчета
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {REPORT_TYPES.map(({ type, name, description }) => (
                  <button
                    key={type}
                    onClick={() => handleSelectType(type)}
                    className={`p-4 text-left rounded-lg border-2 transition-colors ${
                      reportType === type
                        ? 'border-accent-500 bg-accent-500/10 dark:bg-accent-500/20'
                        : 'border-secondary-200 dark:border-secondary-600 bg-white/5 dark:bg-secondary-800/50 hover:border-secondary-300 dark:hover:border-secondary-500'
                    }`}
                  >
                    <span className="font-medium text-secondary-900 dark:text-secondary-100">{name}</span>
                    <p className="text-sm text-secondary-600 dark:text-secondary-300 mt-1">{description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100 mb-4">
                Выберите формат
              </h3>
              <div className="flex gap-4">
                {FORMATS.map(({ format: fmt, name }) => (
                  <button
                    key={fmt}
                    onClick={() => handleSelectFormat(fmt)}
                    className={`px-6 py-3 rounded-lg border-2 transition-colors ${
                      format === fmt
                        ? 'border-accent-500 bg-accent-500/10 dark:bg-accent-500/20'
                        : 'border-secondary-200 dark:border-secondary-600 bg-white/5 dark:bg-secondary-800/50 hover:border-secondary-300 dark:hover:border-secondary-500'
                    }`}
                  >
                    <span className="font-medium text-secondary-900 dark:text-secondary-100">{name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setStep('filters')}>Далее</Button>
            </div>
          </div>
        )}

        {step === 'filters' && (
          <div className="space-y-6">
            <ReportFilters
              filters={filters}
              onChange={setFilters}
              showContractor={reportType !== 'contractor'}
              showObject={reportType !== 'object'}
              showCriticality={reportType !== 'contractor_rework'}
            />
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep('type')}>
                Назад
              </Button>
              <Button onClick={() => setStep('fields')}>Далее</Button>
            </div>
          </div>
        )}

        {step === 'fields' && (
          <div className="space-y-6">
            <ReportFieldSelector
              availableFields={[]}
              selectedFields={selectedFields}
              onChange={setSelectedFields}
            />
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep('filters')}>
                Назад
              </Button>
              <Button onClick={() => setStep('preview')}>Далее</Button>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <ReportPreview
            reportType={reportType}
            filters={filters}
            format={format}
            selectedFields={selectedFields}
            onGenerate={handleGenerate}
            onBack={() => setStep('fields')}
            isGenerating={generateMutation.isPending}
          />
        )}

        {step === 'result' && generatedReport && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100">
              Результат генерации
            </h3>
            <ReportDownload report={generatedReport} />
            <div className="flex justify-center">
              <Button onClick={handleReset}>Создать новый отчет</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
