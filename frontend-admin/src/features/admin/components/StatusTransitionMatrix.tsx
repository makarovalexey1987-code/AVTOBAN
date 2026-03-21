import { useState } from 'react';
import { Check, X, Edit2 } from 'lucide-react';
import { Button, Modal, Input } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useStatusTransitions, useUpdateStatusTransition } from '../hooks';
import type { StatusTransition } from '../types';

/** Коды статусов дефекта — как в API (`DefectStatus.code`) */
const STATUSES = [
  { code: 'NEW', name: 'Новый', color: 'bg-gray-500' },
  { code: 'ASSIGNED', name: 'Назначен', color: 'bg-blue-500' },
  { code: 'IN_PROGRESS', name: 'В работе', color: 'bg-purple-500' },
  { code: 'IN_DISPUTE', name: 'В споре', color: 'bg-amber-500' },
  { code: 'ON_REVIEW', name: 'На проверке', color: 'bg-cyan-500' },
  { code: 'CLOSED', name: 'Закрыт', color: 'bg-gray-600' },
  { code: 'REJECTED', name: 'Отклонен', color: 'bg-red-500' },
];

export function StatusTransitionMatrix() {
  const [editingTransition, setEditingTransition] = useState<StatusTransition | null>(null);
  const [editRoles, setEditRoles] = useState<string>('');

  const { data: transitions, isLoading } = useStatusTransitions();
  const updateTransition = useUpdateStatusTransition();

  const getTransition = (from: string, to: string) => {
    return transitions?.find((t) => t.from_status === from && t.to_status === to);
  };

  const handleToggle = async (from: string, to: string) => {
    const existing = getTransition(from, to);
    if (existing) {
      await updateTransition.mutateAsync({
        id: existing.id,
        data: { is_active: !existing.is_active },
      });
    }
  };

  const handleEdit = (transition: StatusTransition) => {
    setEditingTransition(transition);
    setEditRoles(transition.allowed_roles.join(', '));
  };

  const handleSaveEdit = async () => {
    if (!editingTransition) return;
    await updateTransition.mutateAsync({
      id: editingTransition.id,
      data: {
        allowed_roles: editRoles.split(',').map((r) => r.trim()).filter(Boolean),
        requires_comment: editingTransition.requires_comment,
      },
    });
    setEditingTransition(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-[rgb(var(--color-text))]">
          Матрица переходов статусов
        </h3>
        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
          Настройте разрешенные переходы между статусами дефектов
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))] p-3 text-left text-sm font-medium">
                Из / В
              </th>
              {STATUSES.map((status) => (
                <th
                  key={status.code}
                  className="border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))] p-3 text-center text-sm font-medium"
                >
                  <div className="flex items-center justify-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full', status.color)} />
                    {status.name}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STATUSES.map((fromStatus) => (
              <tr key={fromStatus.code}>
                <td className="border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))] p-3 text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full', fromStatus.color)} />
                    {fromStatus.name}
                  </div>
                </td>
                {STATUSES.map((toStatus) => {
                  const transition = getTransition(fromStatus.code, toStatus.code);
                  const isSame = fromStatus.code === toStatus.code;

                  return (
                    <td
                      key={toStatus.code}
                      className={cn(
                        'border border-[rgb(var(--color-border))] p-3 text-center',
                        isSame && 'bg-[rgb(var(--color-bg-secondary))]'
                      )}
                    >
                      {isSame ? (
                        <span className="text-[rgb(var(--color-text-secondary))]">-</span>
                      ) : transition ? (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleToggle(fromStatus.code, toStatus.code)}
                            className={cn(
                              'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                              transition.is_active
                                ? 'bg-green-100 text-green-600 hover:bg-green-200'
                                : 'bg-red-100 text-red-600 hover:bg-red-200'
                            )}
                          >
                            {transition.is_active ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <X className="h-4 w-4" />
                            )}
                          </button>
                          {transition.is_active && (
                            <button
                              onClick={() => handleEdit(transition)}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-bg-secondary))]"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[rgb(var(--color-text-secondary))]">-</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm text-[rgb(var(--color-text-secondary))]">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-green-100">
            <Check className="h-3 w-3 text-green-600" />
          </div>
          <span>Переход разрешен</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-red-100">
            <X className="h-3 w-3 text-red-600" />
          </div>
          <span>Переход запрещен</span>
        </div>
      </div>

      <Modal
        isOpen={!!editingTransition}
        onClose={() => setEditingTransition(null)}
        title="Настройка перехода"
        size="md"
      >
        {editingTransition && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm text-[rgb(var(--color-text-secondary))]">
                Переход: {editingTransition.from_status} → {editingTransition.to_status}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Разрешенные роли (через запятую)
              </label>
              <Input
                value={editRoles}
                onChange={(e) => setEditRoles(e.target.value)}
                placeholder="admin, inspector"
              />
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingTransition.requires_comment}
                  onChange={(e) =>
                    setEditingTransition({
                      ...editingTransition,
                      requires_comment: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-[rgb(var(--color-border))]"
                />
                <span className="text-sm text-[rgb(var(--color-text))]">
                  Требуется комментарий
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[rgb(var(--color-border))]">
              <Button variant="outline" onClick={() => setEditingTransition(null)}>
                Отмена
              </Button>
              <Button onClick={handleSaveEdit} disabled={updateTransition.isPending}>
                {updateTransition.isPending ? 'Сохранение...' : 'Сохранить'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
