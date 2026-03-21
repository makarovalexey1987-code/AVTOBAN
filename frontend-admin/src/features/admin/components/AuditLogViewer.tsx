import { useState } from 'react';
import { ChevronDown, ChevronUp, Filter, X } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Button,
  Input,
  Badge,
} from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useAuditLogs } from '../hooks';
import type { AuditLog, AuditLogFilters } from '../types';

const ACTION_LABELS: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'secondary' }> = {
  create: { label: 'Создание', variant: 'success' },
  update: { label: 'Изменение', variant: 'warning' },
  delete: { label: 'Удаление', variant: 'error' },
  login: { label: 'Вход', variant: 'secondary' },
  logout: { label: 'Выход', variant: 'secondary' },
};

const ENTITY_LABELS: Record<string, string> = {
  user: 'Пользователь',
  object: 'Объект',
  defect: 'Дефект',
  inspection: 'Осмотр',
  report: 'Отчет',
};

interface AuditLogViewerProps {
  entityType?: string;
  entityId?: number;
}

export function AuditLogViewer({ entityType, entityId }: AuditLogViewerProps) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<AuditLogFilters>({
    entity_type: entityType,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const { data, isLoading } = useAuditLogs(
    entityId ? { ...filters, entity_type: entityType } : filters,
    page
  );

  const toggleRow = (id: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const renderChanges = (log: AuditLog) => {
    const { old_values, new_values } = log.changes;
    if (!old_values && !new_values) return null;

    const allKeys = new Set([
      ...Object.keys(old_values || {}),
      ...Object.keys(new_values || {}),
    ]);

    return (
      <div className="mt-2 rounded-lg bg-[rgb(var(--color-bg-secondary))] p-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[rgb(var(--color-text-secondary))]">
              <th className="pb-2 text-left font-medium">Поле</th>
              <th className="pb-2 text-left font-medium">Было</th>
              <th className="pb-2 text-left font-medium">Стало</th>
            </tr>
          </thead>
          <tbody>
            {Array.from(allKeys).map((key) => {
              const oldVal = old_values?.[key];
              const newVal = new_values?.[key];
              const changed = JSON.stringify(oldVal) !== JSON.stringify(newVal);

              return (
                <tr key={key} className={cn(changed && 'bg-yellow-50')}>
                  <td className="py-1 font-medium text-[rgb(var(--color-text))]">{key}</td>
                  <td className="py-1 text-red-600">
                    {oldVal !== undefined ? JSON.stringify(oldVal) : '-'}
                  </td>
                  <td className="py-1 text-green-600">
                    {newVal !== undefined ? JSON.stringify(newVal) : '-'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const handleFilterChange = (key: keyof AuditLogFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value || undefined }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ entity_type: entityType });
    setPage(1);
  };

  const hasActiveFilters = Object.values(filters).some(
    (v) => v !== undefined && v !== entityType
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      {!entityType && (
        <div className="mb-4 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="mr-2 h-4 w-4" />
            Фильтры
            {hasActiveFilters && (
              <Badge variant="primary" className="ml-2">
                {Object.values(filters).filter((v) => v !== undefined).length}
              </Badge>
            )}
          </Button>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="mr-2 h-4 w-4" />
              Сбросить
            </Button>
          )}
        </div>
      )}

      {showFilters && (
        <div className="mb-4 grid gap-4 rounded-lg border border-[rgb(var(--color-border))] p-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm text-[rgb(var(--color-text-secondary))]">
              Поиск
            </label>
            <Input
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Поиск..."
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[rgb(var(--color-text-secondary))]">
              Действие
            </label>
            <select
              value={filters.action || ''}
              onChange={(e) => handleFilterChange('action', e.target.value)}
              className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm"
            >
              <option value="">Все</option>
              <option value="create">Создание</option>
              <option value="update">Изменение</option>
              <option value="delete">Удаление</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-[rgb(var(--color-text-secondary))]">
              Дата с
            </label>
            <Input
              type="date"
              value={filters.date_from || ''}
              onChange={(e) => handleFilterChange('date_from', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[rgb(var(--color-text-secondary))]">
              Дата по
            </label>
            <Input
              type="date"
              value={filters.date_to || ''}
              onChange={(e) => handleFilterChange('date_to', e.target.value)}
            />
          </div>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-8" />
            <TableHead>Дата/время</TableHead>
            <TableHead>Пользователь</TableHead>
            <TableHead>Действие</TableHead>
            <TableHead>Объект</TableHead>
            <TableHead>IP-адрес</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.results.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-8 text-center text-[rgb(var(--color-text-secondary))]">
                Записи не найдены
              </TableCell>
            </TableRow>
          ) : (
            data?.results.map((log) => {
              const isExpanded = expandedRows.has(log.id);
              const hasChanges =
                log.changes.old_values || log.changes.new_values;
              const actionConfig = ACTION_LABELS[log.action] || {
                label: log.action,
                variant: 'secondary' as const,
              };

              return (
                <>
                  <TableRow key={log.id}>
                    <TableCell>
                      {hasChanges && (
                        <button
                          onClick={() => toggleRow(log.id)}
                          className="p-1 hover:bg-[rgb(var(--color-bg-secondary))] rounded"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(log.created_at).toLocaleString('ru-RU')}
                    </TableCell>
                    <TableCell>
                      {log.user ? (
                        <span className="font-medium">
                          {log.user.fullName || log.user.email}
                        </span>
                      ) : (
                        <span className="text-[rgb(var(--color-text-secondary))]">
                          Система
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={actionConfig.variant}>
                        {actionConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <span className="text-[rgb(var(--color-text-secondary))]">
                          {ENTITY_LABELS[log.entity_type] || log.entity_type}:
                        </span>{' '}
                        <span className="font-medium">{log.entity_repr}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {log.ip_address || '-'}
                    </TableCell>
                  </TableRow>
                  {isExpanded && hasChanges && (
                    <TableRow>
                      <TableCell colSpan={6} className="bg-[rgb(var(--color-bg))]">
                        {renderChanges(log)}
                      </TableCell>
                    </TableRow>
                  )}
                </>
              );
            })
          )}
        </TableBody>
      </Table>

      {data && data.count > 20 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-[rgb(var(--color-text-secondary))]">
            Показано {data.results.length} из {data.count}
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
              disabled={!data.next}
              onClick={() => setPage((p) => p + 1)}
            >
              Далее
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
