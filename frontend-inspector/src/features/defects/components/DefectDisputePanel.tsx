import { useState } from 'react';
import { Scale } from 'lucide-react';
import { Button, Card } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useUIStore } from '@/app/store/uiStore';
import type { Defect } from '../types';
import { useResolveDefectDispute } from '../hooks';

interface DefectDisputePanelProps {
  defect: Defect;
}

export function DefectDisputePanel({ defect }: DefectDisputePanelProps) {
  const resolveDispute = useResolveDefectDispute();
  const [resolution, setResolution] = useState('');
  const addToast = useUIStore((s) => s.addToast);

  const statusCode = defect.status?.code ?? defect.status_code;
  if (statusCode !== 'IN_DISPUTE') {
    return null;
  }

  const handleResolve = async (outcome: 'return_to_work' | 'reject') => {
    const text = resolution.trim();
    if (text.length < 3) {
      addToast({
        type: 'warning',
        title: 'Недостаточно текста',
        message: 'Укажите решение по спору не короче 3 символов.',
      });
      return;
    }
    try {
      await resolveDispute.mutateAsync({
        id: defect.id,
        outcome,
        resolution: text,
      });
      setResolution('');
      addToast({
        type: 'success',
        title: outcome === 'reject' ? 'Дефект отклонён' : 'Возврат в работу',
        message: 'Решение по спору сохранено.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Не удалось применить решение',
        message: err instanceof Error ? err.message : 'Повторите попытку позже.',
      });
    }
  };

  return (
    <Card className="mb-4 border-warning-200 bg-warning-50/40 dark:border-warning-800 dark:bg-warning-900/20">
      <div className="flex items-start gap-3">
        <Scale className="mt-0.5 h-6 w-6 shrink-0 text-warning-600" />
        <div className="min-w-0 flex-1">
          <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">Спор по дефекту</h3>
          {defect.dispute_reason_text ? (
            <div className="mb-4 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] p-3">
              <p className="text-sm text-[rgb(var(--color-text-secondary))]">Обоснование подрядчика</p>
              <p className="mt-1 whitespace-pre-wrap text-[rgb(var(--color-text))]">
                {defect.dispute_reason_text}
              </p>
            </div>
          ) : null}

          <div className="w-full">
            <label
              htmlFor="dispute-resolution"
              className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]"
            >
              Решение по спору
            </label>
            <textarea
              id="dispute-resolution"
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              rows={4}
              placeholder="Укажите решение: возврат в работу или отклонение дефекта с обоснованием"
              className={cn(
                'w-full rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/75 px-3 py-2.5 text-sm text-[rgb(var(--color-text))]',
                'placeholder:text-[rgb(var(--color-text-secondary))]',
                'focus:outline-none focus:ring-2 focus:ring-accent-400/25'
              )}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="primary"
              isLoading={resolveDispute.isPending}
              disabled={resolution.trim().length < 3}
              onClick={() => void handleResolve('return_to_work')}
            >
              Вернуть в работу
            </Button>
            <Button
              variant="danger"
              isLoading={resolveDispute.isPending}
              disabled={resolution.trim().length < 3}
              onClick={() => void handleResolve('reject')}
            >
              Отклонить дефект
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
