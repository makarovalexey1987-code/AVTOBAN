import { useState } from 'react';
import { Plus, X, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Card, Modal, Input } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/formatters';
import { getContrastTextColor } from '@/shared/lib/getContrastColor';
import type { InspectionDefect } from '../types';

interface InspectionDefectsProps {
  defects: InspectionDefect[];
  canManage?: boolean;
  onAdd?: (defectId: string, notes?: string) => void;
  onRemove?: (defectId: string) => void;
  availableDefects?: Array<{ id: string; code: string; title: string }>;
}

export function InspectionDefects({
  defects,
  canManage = false,
  onAdd,
  onRemove,
  availableDefects = [],
}: InspectionDefectsProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedDefectId, setSelectedDefectId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const handleAdd = () => {
    if (selectedDefectId && onAdd) {
      onAdd(selectedDefectId, notes || undefined);
      setIsAddModalOpen(false);
      setSelectedDefectId(null);
      setNotes('');
    }
  };

  const existingDefectIds = new Set(
    defects.map((d) => {
      const id = d.defect?.id ?? (d as { defect_id?: string }).defect_id;
      return id != null ? String(id) : '';
    }).filter(Boolean)
  );
  const filteredAvailableDefects = availableDefects.filter(
    (d) => !existingDefectIds.has(d.id)
  );

  if (defects.length === 0) {
    return (
      <Card>
        <div className="py-8 text-center">
          <p className="mb-4 text-[rgb(var(--color-text-secondary))]">
            Дефекты не добавлены
          </p>
          {canManage && onAdd && (
            <Button onClick={() => setIsAddModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Добавить дефект
            </Button>
          )}
        </div>

        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Добавить дефект"
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Дефект
              </label>
              <select
                className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
                value={selectedDefectId || ''}
                onChange={(e) =>
                  setSelectedDefectId(e.target.value || null)
                }
              >
                <option value="">Выберите дефект</option>
                {filteredAvailableDefects.map((defect) => (
                  <option key={defect.id} value={defect.id}>
                    {defect.code} - {defect.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Примечание
              </label>
              <Input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Комментарий к дефекту"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-[rgb(var(--color-border))] pt-4">
              <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
                Отмена
              </Button>
              <Button onClick={handleAdd} disabled={!selectedDefectId}>
                Добавить
              </Button>
            </div>
          </div>
        </Modal>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-[rgb(var(--color-text))]">
          Дефекты ({defects.length})
        </h3>
        {canManage && onAdd && (
          <Button variant="outline" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Добавить
          </Button>
        )}
      </div>

      <div className="divide-y divide-[rgb(var(--color-border))]">
        {defects.map((item) => (
          <div key={item.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                    {item.defect.code}
                  </span>
                  <span
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: `${item.defect.status.color}20`,
                      color: getContrastTextColor(item.defect.status.color),
                    }}
                  >
                    {item.defect.status.name}
                  </span>
                </div>
                <p className="mt-1 text-[rgb(var(--color-text))]">{item.defect.title}</p>
                <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">
                  Добавлен: {formatDateTime(item.added_at)}
                </p>
                {item.notes && (
                  <p className="mt-2 rounded-lg bg-[rgb(var(--color-surface-soft))]/70 p-2 text-sm text-[rgb(var(--color-text))]">
                    {item.notes}
                  </p>
                )}
                {item.status_before && item.status_after && (
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 font-medium"
                      style={{
                        backgroundColor: `${item.status_before.color}20`,
                        color: getContrastTextColor(item.status_before.color),
                      }}
                    >
                      {item.status_before.name}
                    </span>
                    <span className="text-[rgb(var(--color-text-secondary))]">-&gt;</span>
                    <span
                      className="inline-flex items-center rounded-full px-2 py-0.5 font-medium"
                      style={{
                        backgroundColor: `${item.status_after.color}20`,
                        color: getContrastTextColor(item.status_after.color),
                      }}
                    >
                      {item.status_after.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/defects/${item.defect.id}`}
                  className="text-primary-600 hover:text-primary-700"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
                {canManage && onRemove && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(String(item.defect.id))}
                  >
                    <X className="h-4 w-4 text-danger-600" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Добавить дефект"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Дефект
            </label>
            <select
              className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
              value={selectedDefectId || ''}
              onChange={(e) =>
                setSelectedDefectId(e.target.value || null)
              }
            >
              <option value="">Выберите дефект</option>
              {filteredAvailableDefects.map((defect) => (
                <option key={defect.id} value={defect.id}>
                  {defect.code} - {defect.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Примечание
            </label>
            <Input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Комментарий к дефекту"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-[rgb(var(--color-border))] pt-4">
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleAdd} disabled={!selectedDefectId}>
              Добавить
            </Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
