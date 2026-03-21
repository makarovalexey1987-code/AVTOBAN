import { useState } from 'react';
import { Save, Info } from 'lucide-react';
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/shared/ui';
import { useSystemSettings, useUpdateSystemSetting } from '../hooks';
import type { SystemSetting } from '../types';

export function SystemSettings() {
  const { data: settings, isLoading } = useSystemSettings();
  const updateSetting = useUpdateSystemSetting();

  const [editedValues, setEditedValues] = useState<Record<string, unknown>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const handleChange = (key: string, value: unknown) => {
    setEditedValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (setting: SystemSetting) => {
    const newValue = editedValues[setting.key];
    if (newValue === undefined) return;

    setSavingKey(setting.key);
    try {
      await updateSetting.mutateAsync({ key: setting.key, value: newValue });
      setEditedValues((prev) => {
        const next = { ...prev };
        delete next[setting.key];
        return next;
      });
    } finally {
      setSavingKey(null);
    }
  };

  const getValue = (setting: SystemSetting) => {
    if (setting.key in editedValues) {
      return editedValues[setting.key];
    }
    return setting.value;
  };

  const hasChanges = (key: string) => key in editedValues;

  const renderSettingInput = (setting: SystemSetting) => {
    const value = getValue(setting);
    const disabled = !setting.is_editable;

    if (typeof setting.value === 'boolean') {
      return (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={value as boolean}
            onChange={(e) => handleChange(setting.key, e.target.checked)}
            disabled={disabled}
            className="h-4 w-4 rounded border-[rgb(var(--color-border))]"
          />
          <span className="text-sm text-[rgb(var(--color-text))]">
            {value ? 'Включено' : 'Выключено'}
          </span>
        </label>
      );
    }

    if (typeof setting.value === 'number') {
      return (
        <Input
          type="number"
          value={value as number}
          onChange={(e) => handleChange(setting.key, parseFloat(e.target.value) || 0)}
          disabled={disabled}
        />
      );
    }

    if (Array.isArray(setting.value)) {
      return (
        <Input
          value={(value as unknown[]).join(', ')}
          onChange={(e) =>
            handleChange(
              setting.key,
              e.target.value.split(',').map((v) => v.trim())
            )
          }
          disabled={disabled}
          placeholder="Значения через запятую"
        />
      );
    }

    return (
      <Input
        value={value as string}
        onChange={(e) => handleChange(setting.key, e.target.value)}
        disabled={disabled}
      />
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
      </div>
    );
  }

  const groupedSettings = settings?.reduce(
    (acc, setting) => {
      const group = setting.key.split('_')[0];
      if (!acc[group]) {
        acc[group] = [];
      }
      acc[group].push(setting);
      return acc;
    },
    {} as Record<string, SystemSetting[]>
  );

  const groupLabels: Record<string, string> = {
    notification: 'Уведомления',
    deadline: 'Сроки',
    import: 'Импорт',
    export: 'Экспорт',
    security: 'Безопасность',
    general: 'Общие',
  };

  return (
    <div className="space-y-6">
      {Object.entries(groupedSettings || {}).map(([group, groupSettings]) => (
        <Card key={group}>
          <CardHeader>
            <CardTitle>{groupLabels[group] || group}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {groupSettings.map((setting) => (
              <div
                key={setting.key}
                className="flex items-start justify-between gap-4 pb-4 border-b border-[rgb(var(--color-border))] last:border-0 last:pb-0"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <label className="font-medium text-[rgb(var(--color-text))]">
                      {setting.key}
                    </label>
                    {!setting.is_editable && (
                      <span className="rounded bg-[rgb(var(--color-bg-secondary))] px-2 py-0.5 text-xs text-[rgb(var(--color-text-secondary))]">
                        Только чтение
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
                    {setting.description}
                  </p>
                  <div className="mt-3 max-w-md">{renderSettingInput(setting)}</div>
                </div>
                {hasChanges(setting.key) && setting.is_editable && (
                  <Button
                    size="sm"
                    onClick={() => handleSave(setting)}
                    disabled={savingKey === setting.key}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {savingKey === setting.key ? 'Сохранение...' : 'Сохранить'}
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardContent className="flex items-start gap-3 pt-6">
          <Info className="h-5 w-5 flex-shrink-0 text-[rgb(var(--color-primary))]" />
          <div className="text-sm text-[rgb(var(--color-text-secondary))]">
            <p>
              Некоторые настройки помечены как "Только чтение" и не могут быть изменены
              через интерфейс. Для их изменения обратитесь к системному администратору.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
