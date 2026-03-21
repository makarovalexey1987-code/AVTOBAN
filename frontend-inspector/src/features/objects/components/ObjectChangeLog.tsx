import { History, Plus, Edit, Archive, RotateCcw } from 'lucide-react';
import { Card, CardContent, Spinner } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/formatters';
import { useObjectHistory } from '../hooks';
import type { ObjectChangeLog as ChangeLog, ObjectChangeAction } from '../types';

interface ObjectChangeLogProps {
  objectId: number;
}

export function ObjectChangeLog({ objectId }: ObjectChangeLogProps) {
  const { data: history, isLoading } = useObjectHistory(objectId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <Card>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <History className="h-12 w-12 text-[rgb(var(--color-text-secondary))] mb-4" />
            <p className="text-[rgb(var(--color-text-secondary))]">История изменений пуста</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <h3 className="text-lg font-semibold text-[rgb(var(--color-text))] mb-4">
          История изменений
        </h3>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-[rgb(var(--color-border))]" />
          <div className="space-y-6">
            {history.map((entry) => (
              <ChangeLogEntry key={entry.id} entry={entry} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface ChangeLogEntryProps {
  entry: ChangeLog;
}

function ChangeLogEntry({ entry }: ChangeLogEntryProps) {
  const actionConfig = getActionConfig(entry.action);

  return (
    <div className="relative pl-10">
      <div
        className={`absolute left-2 top-1 flex h-5 w-5 items-center justify-center rounded-full ${actionConfig.bgColor}`}
      >
        <actionConfig.icon className={`h-3 w-3 ${actionConfig.iconColor}`} />
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="font-medium text-[rgb(var(--color-text))]">
            {actionConfig.label}
          </span>
          <span className="text-sm text-[rgb(var(--color-text-secondary))]">
            {entry.user.fullName}
          </span>
        </div>
        <p className="text-sm text-[rgb(var(--color-text-secondary))] mb-2">
          {formatDateTime(entry.created_at)}
        </p>
        {Object.keys(entry.changes).length > 0 && (
          <div className="rounded-lg bg-[rgb(var(--color-bg-secondary))] p-3 text-sm">
            <ChangesList changes={entry.changes} />
          </div>
        )}
      </div>
    </div>
  );
}

function getActionConfig(action: ObjectChangeAction) {
  switch (action) {
    case 'CREATE':
      return {
        label: 'Создание',
        icon: Plus,
        bgColor: 'bg-success-100 dark:bg-success-900/20',
        iconColor: 'text-success-600',
      };
    case 'UPDATE':
      return {
        label: 'Изменение',
        icon: Edit,
        bgColor: 'bg-primary-100 dark:bg-primary-900/20',
        iconColor: 'text-primary-600',
      };
    case 'ARCHIVE':
      return {
        label: 'Архивирование',
        icon: Archive,
        bgColor: 'bg-warning-100 dark:bg-warning-900/20',
        iconColor: 'text-warning-600',
      };
    case 'RESTORE':
      return {
        label: 'Восстановление',
        icon: RotateCcw,
        bgColor: 'bg-secondary-100 dark:bg-secondary-800',
        iconColor: 'text-[rgb(var(--color-text-secondary))]',
      };
  }
}

interface ChangesListProps {
  changes: Record<string, unknown>;
}

function ChangesList({ changes }: ChangesListProps) {
  const fieldLabels: Record<string, string> = {
    name: 'Название',
    code: 'Код',
    address: 'Адрес',
    description: 'Описание',
    object_type: 'Тип объекта',
    warranty_start_date: 'Начало гарантии',
    warranty_end_date: 'Окончание гарантии',
    responsible_user: 'Ответственный',
    is_active: 'Статус',
  };

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined) return 'не указано';
    if (typeof value === 'boolean') return value ? 'Активен' : 'В архиве';
    if (typeof value === 'object') {
      if ('name' in (value as Record<string, unknown>)) {
        return String((value as Record<string, unknown>).name);
      }
      return JSON.stringify(value);
    }
    return String(value);
  };

  return (
    <ul className="space-y-1">
      {Object.entries(changes).map(([field, change]) => {
        const changeData = change as { old?: unknown; new?: unknown };
        const label = fieldLabels[field] || field;

        return (
          <li key={field} className="text-[rgb(var(--color-text-secondary))]">
            <span className="font-medium">{label}:</span>{' '}
            {changeData.old !== undefined && (
              <>
                <span className="line-through text-danger-600">
                  {formatValue(changeData.old)}
                </span>
                {' -> '}
              </>
            )}
            <span className="text-success-600">{formatValue(changeData.new)}</span>
          </li>
        );
      })}
    </ul>
  );
}
