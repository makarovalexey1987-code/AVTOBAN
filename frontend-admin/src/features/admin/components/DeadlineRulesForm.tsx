import { useState } from 'react';
import { Save } from 'lucide-react';
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useDeadlineConfigs, useUpdateDeadlineConfig } from '../hooks';
import type { DeadlineConfig, DefectCriticality } from '../types';

const CRITICALITY_CONFIG: Record<
  DefectCriticality,
  { label: string; color: string; bgColor: string }
> = {
  low: { label: 'Низкая', color: 'text-green-600', bgColor: 'bg-green-100' },
  medium: { label: 'Средняя', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  high: { label: 'Высокая', color: 'text-orange-600', bgColor: 'bg-orange-100' },
  critical: { label: 'Критическая', color: 'text-red-600', bgColor: 'bg-red-100' },
};

/** Коды API: CRITICAL, HIGH, MEDIUM, LOW → ключи UI. */
function criticalityUiKey(code: string | undefined): DefectCriticality {
  const k = (code ?? '').toLowerCase();
  if (k === 'critical' || k === 'high' || k === 'medium' || k === 'low') {
    return k;
  }
  return 'medium';
}

export function DeadlineRulesForm() {
  const { data: configs, isLoading, isError, error } = useDeadlineConfigs();
  const updateConfig = useUpdateDeadlineConfig();

  const [editedConfigs, setEditedConfigs] = useState<Record<string, Partial<DeadlineConfig>>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const handleChange = (id: string, field: keyof DeadlineConfig, value: unknown) => {
    setEditedConfigs((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const handleSave = async (config: DeadlineConfig) => {
    const edited = editedConfigs[config.id];
    if (!edited) return;

    setSavingId(config.id);
    try {
      await updateConfig.mutateAsync({ id: config.id, data: edited });
      setEditedConfigs((prev) => {
        const next = { ...prev };
        delete next[config.id];
        return next;
      });
    } finally {
      setSavingId(null);
    }
  };

  const getValue = (config: DeadlineConfig, field: keyof DeadlineConfig) => {
    const edited = editedConfigs[config.id];
    if (edited && field in edited) {
      return edited[field];
    }
    return config[field];
  };

  const hasChanges = (id: string) => {
    return !!editedConfigs[id] && Object.keys(editedConfigs[id]).length > 0;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
      </div>
    );
  }

  if (isError) {
    return (
      <p className="rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-800 dark:border-danger-800 dark:bg-danger-950/40 dark:text-danger-200">
        {error instanceof Error ? error.message : 'Не удалось загрузить настройки сроков'}
      </p>
    );
  }

  if (!configs?.length) {
    return (
      <p className="text-sm text-[rgb(var(--color-text-secondary))]">
        Нет записей по срокам. Убедитесь, что в справочнике критичности есть уровни и выполнено
        заполнение БД (например, seed / миграции).
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-[rgb(var(--color-text))]">
          Настройка сроков по критичности
        </h3>
        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
          Укажите сроки реагирования и устранения дефектов в зависимости от их критичности
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {configs.map((config) => {
          const critKey = criticalityUiKey(config.criticality_code);
          const critConfig = CRITICALITY_CONFIG[critKey];
          const reminderDays = Array.isArray(getValue(config, 'reminder_days_before'))
            ? (getValue(config, 'reminder_days_before') as number[])
            : [];

          return (
            <Card key={config.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-3 py-1 text-sm font-medium',
                        critConfig.bgColor,
                        critConfig.color
                      )}
                    >
                      {critConfig.label}
                    </span>
                  </CardTitle>
                  {hasChanges(config.id) && (
                    <Button
                      size="sm"
                      onClick={() => handleSave(config)}
                      disabled={savingId === config.id}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      {savingId === config.id ? 'Сохранение...' : 'Сохранить'}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                      Срок реагирования (дней)
                    </label>
                    <Input
                      type="number"
                      min={1}
                      value={getValue(config, 'response_days') as number}
                      onChange={(e) =>
                        handleChange(config.id, 'response_days', parseInt(e.target.value) || 0)
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                      Срок устранения (дней)
                    </label>
                    <Input
                      type="number"
                      min={1}
                      value={getValue(config, 'resolution_days') as number}
                      onChange={(e) =>
                        handleChange(config.id, 'resolution_days', parseInt(e.target.value) || 0)
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                    Напоминания за N дней до срока
                  </label>
                  <Input
                    value={reminderDays.join(', ')}
                    onChange={(e) =>
                      handleChange(
                        config.id,
                        'reminder_days_before',
                        e.target.value
                          .split(',')
                          .map((v) => parseInt(v.trim()))
                          .filter((v) => !isNaN(v))
                      )
                    }
                    placeholder="3, 1"
                  />
                  <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">
                    Через запятую, например: 3, 1
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                    Эскалация через N дней после срока
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={getValue(config, 'escalation_days_after') as number}
                    onChange={(e) =>
                      handleChange(
                        config.id,
                        'escalation_days_after',
                        parseInt(e.target.value) || 0
                      )
                    }
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
