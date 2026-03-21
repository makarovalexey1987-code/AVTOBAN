import { useState, useCallback } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, XCircle, Download, AlertTriangle } from 'lucide-react';
import { Button, Card, CardContent } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useCreateImport, useImportJob, useDownloadImportTemplate } from '../hooks';

type ImportType = 'objects' | 'defects' | 'users';

const IMPORT_TYPES: { value: ImportType; label: string; description: string }[] = [
  { value: 'objects', label: 'Объекты', description: 'Импорт объектов контроля' },
  { value: 'defects', label: 'Дефекты', description: 'Импорт дефектов' },
  { value: 'users', label: 'Пользователи', description: 'Импорт пользователей' },
];

type WizardStep = 'select-type' | 'upload' | 'processing' | 'result';

export function ImportWizard() {
  const [step, setStep] = useState<WizardStep>('select-type');
  const [importType, setImportType] = useState<ImportType | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [jobId, setJobId] = useState<number | null>(null);

  const createImport = useCreateImport();
  const downloadTemplate = useDownloadImportTemplate();
  const { data: importJob } = useImportJob(jobId || undefined);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
    }
  }, []);

  const handleUpload = async () => {
    if (!file || !importType) return;

    setStep('processing');
    try {
      const job = await createImport.mutateAsync({
        file,
        importType,
        onProgress: setUploadProgress,
      });
      setJobId(job.id);
      setStep('result');
    } catch {
      setStep('upload');
    }
  };

  const handleDownloadTemplate = () => {
    if (importType) {
      downloadTemplate.mutate(importType);
    }
  };

  const handleReset = () => {
    setStep('select-type');
    setImportType(null);
    setFile(null);
    setUploadProgress(0);
    setJobId(null);
  };

  const renderStepIndicator = () => {
    const steps = [
      { key: 'select-type', label: 'Тип импорта' },
      { key: 'upload', label: 'Загрузка файла' },
      { key: 'processing', label: 'Обработка' },
      { key: 'result', label: 'Результат' },
    ];

    const currentIndex = steps.findIndex((s) => s.key === step);

    return (
      <div className="mb-8 flex items-center justify-center">
        {steps.map((s, index) => (
          <div key={s.key} className="flex items-center">
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium',
                index <= currentIndex
                  ? 'bg-[rgb(var(--color-primary))] text-white'
                  : 'bg-[rgb(var(--color-bg-secondary))] text-[rgb(var(--color-text-secondary))]'
              )}
            >
              {index + 1}
            </div>
            <span
              className={cn(
                'ml-2 text-sm',
                index <= currentIndex
                  ? 'text-[rgb(var(--color-text))]'
                  : 'text-[rgb(var(--color-text-secondary))]'
              )}
            >
              {s.label}
            </span>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'mx-4 h-0.5 w-12',
                  index < currentIndex
                    ? 'bg-[rgb(var(--color-primary))]'
                    : 'bg-[rgb(var(--color-border))]'
                )}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderSelectType = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-[rgb(var(--color-text))]">
        Выберите тип импорта
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        {IMPORT_TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => {
              setImportType(type.value);
              setStep('upload');
            }}
            className={cn(
              'rounded-lg border p-6 text-left transition-colors',
              'border-[rgb(var(--color-border))] hover:border-[rgb(var(--color-primary))]',
              'hover:bg-[rgb(var(--color-bg-secondary))]'
            )}
          >
            <FileSpreadsheet className="mb-3 h-8 w-8 text-[rgb(var(--color-primary))]" />
            <div className="font-medium text-[rgb(var(--color-text))]">{type.label}</div>
            <div className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
              {type.description}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderUpload = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[rgb(var(--color-text))]">
          Загрузка файла
        </h3>
        <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
          <Download className="mr-2 h-4 w-4" />
          Скачать шаблон
        </Button>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={cn(
          'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12',
          'border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))]',
          'transition-colors hover:border-[rgb(var(--color-primary))]'
        )}
      >
        <Upload className="mb-4 h-12 w-12 text-[rgb(var(--color-text-secondary))]" />
        <p className="mb-2 text-[rgb(var(--color-text))]">
          Перетащите файл сюда или нажмите для выбора
        </p>
        <p className="text-sm text-[rgb(var(--color-text-secondary))]">
          Поддерживаемые форматы: XLSX, CSV
        </p>
        <input
          type="file"
          accept=".xlsx,.csv"
          onChange={handleFileSelect}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>

      {file && (
        <div className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-4">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="h-8 w-8 text-[rgb(var(--color-primary))]" />
            <div>
              <div className="font-medium text-[rgb(var(--color-text))]">{file.name}</div>
              <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                {(file.size / 1024).toFixed(1)} KB
              </div>
            </div>
          </div>
          <Button onClick={() => setFile(null)} variant="ghost" size="sm">
            Удалить
          </Button>
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep('select-type')}>
          Назад
        </Button>
        <Button onClick={handleUpload} disabled={!file || createImport.isPending}>
          {createImport.isPending ? 'Загрузка...' : 'Загрузить'}
        </Button>
      </div>
    </div>
  );

  const renderProcessing = () => (
    <div className="flex flex-col items-center py-12">
      <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
      <h3 className="text-lg font-semibold text-[rgb(var(--color-text))]">
        Обработка файла
      </h3>
      <p className="mt-2 text-[rgb(var(--color-text-secondary))]">
        Пожалуйста, подождите...
      </p>
      {uploadProgress > 0 && uploadProgress < 100 && (
        <div className="mt-4 w-64">
          <div className="h-2 rounded-full bg-[rgb(var(--color-bg-secondary))]">
            <div
              className="h-2 rounded-full bg-[rgb(var(--color-primary))] transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <p className="mt-2 text-center text-sm text-[rgb(var(--color-text-secondary))]">
            {uploadProgress}%
          </p>
        </div>
      )}
    </div>
  );

  const renderResult = () => {
    if (!importJob) return null;

    const isSuccess = importJob.status === 'completed' && importJob.error_rows === 0;
    const hasErrors = importJob.error_rows > 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center py-8">
          {isSuccess ? (
            <CheckCircle className="mb-4 h-16 w-16 text-green-500" />
          ) : hasErrors ? (
            <AlertTriangle className="mb-4 h-16 w-16 text-yellow-500" />
          ) : (
            <XCircle className="mb-4 h-16 w-16 text-red-500" />
          )}
          <h3 className="text-lg font-semibold text-[rgb(var(--color-text))]">
            {isSuccess
              ? 'Импорт завершен успешно'
              : hasErrors
              ? 'Импорт завершен с ошибками'
              : 'Ошибка импорта'}
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-[rgb(var(--color-text))]">
                {importJob.total_rows}
              </div>
              <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                Всего строк
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-500">
                {importJob.success_rows}
              </div>
              <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                Успешно
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-red-500">
                {importJob.error_rows}
              </div>
              <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                С ошибками
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-[rgb(var(--color-text))]">
                {importJob.processed_rows}
              </div>
              <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                Обработано
              </div>
            </CardContent>
          </Card>
        </div>

        {importJob.errors.length > 0 && (
          <div>
            <h4 className="mb-3 font-medium text-[rgb(var(--color-text))]">
              Ошибки импорта
            </h4>
            <div className="max-h-64 overflow-y-auto rounded-lg border border-[rgb(var(--color-border))]">
              <table className="w-full text-sm">
                <thead className="bg-[rgb(var(--color-bg-secondary))]">
                  <tr>
                    <th className="px-4 py-2 text-left">Строка</th>
                    <th className="px-4 py-2 text-left">Поле</th>
                    <th className="px-4 py-2 text-left">Ошибка</th>
                  </tr>
                </thead>
                <tbody>
                  {importJob.errors.map((error, index) => (
                    <tr key={index} className="border-t border-[rgb(var(--color-border))]">
                      <td className="px-4 py-2">{error.row}</td>
                      <td className="px-4 py-2">{error.field}</td>
                      <td className="px-4 py-2 text-red-500">{error.error}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex justify-center">
          <Button onClick={handleReset}>Новый импорт</Button>
        </div>
      </div>
    );
  };

  return (
    <div>
      {renderStepIndicator()}
      {step === 'select-type' && renderSelectType()}
      {step === 'upload' && renderUpload()}
      {step === 'processing' && renderProcessing()}
      {step === 'result' && renderResult()}
    </div>
  );
}
