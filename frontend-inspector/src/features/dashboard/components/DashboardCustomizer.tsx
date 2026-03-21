import { useState, useEffect } from 'react';
import { Settings, Check } from 'lucide-react';
import { Modal, Button } from '@/shared/ui';

export type WidgetId =
  | 'statusSummary'
  | 'overdueDefects'
  | 'awaitingResponse'
  | 'onReview'
  | 'quickActions'
  | 'notifications'
  | 'defectsDynamics'
  | 'recentActivity';

interface WidgetConfig {
  id: WidgetId;
  label: string;
  defaultVisible: boolean;
}

const WIDGETS_CONFIG: WidgetConfig[] = [
  { id: 'statusSummary', label: 'Распределение по статусам', defaultVisible: true },
  { id: 'overdueDefects', label: 'Просроченные дефекты', defaultVisible: true },
  { id: 'awaitingResponse', label: 'Ожидают ответа', defaultVisible: true },
  { id: 'onReview', label: 'На проверке', defaultVisible: true },
  { id: 'quickActions', label: 'Быстрые действия', defaultVisible: true },
  { id: 'notifications', label: 'Уведомления', defaultVisible: true },
  { id: 'defectsDynamics', label: 'Динамика дефектов', defaultVisible: true },
  { id: 'recentActivity', label: 'Последняя активность', defaultVisible: true },
];

const STORAGE_KEY = 'dashboard_widgets_visibility';

export type WidgetVisibility = Record<WidgetId, boolean>;

function getDefaultWidgetVisibility(): WidgetVisibility {
  return WIDGETS_CONFIG.reduce(
    (acc, widget) => {
      acc[widget.id] = widget.defaultVisible;
      return acc;
    },
    {} as WidgetVisibility
  );
}

export function getWidgetVisibility(): WidgetVisibility {
  const defaults = getDefaultWidgetVisibility();

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && typeof parsed === 'object') {
        return WIDGETS_CONFIG.reduce(
          (acc, widget) => {
            acc[widget.id] =
              typeof (parsed as Record<string, unknown>)[widget.id] === 'boolean'
                ? Boolean((parsed as Record<string, unknown>)[widget.id])
                : defaults[widget.id];
            return acc;
          },
          {} as WidgetVisibility
        );
      }
    }
  } catch {
    // ignore parse errors
  }
  return defaults;
}

function saveWidgetVisibility(visibility: WidgetVisibility): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(visibility));
}

interface DashboardCustomizerProps {
  onVisibilityChange?: (visibility: WidgetVisibility) => void;
}

export function DashboardCustomizer({ onVisibilityChange }: DashboardCustomizerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [visibility, setVisibility] = useState<WidgetVisibility>(getWidgetVisibility);

  useEffect(() => {
    onVisibilityChange?.(visibility);
  }, [visibility, onVisibilityChange]);

  const handleToggle = (widgetId: WidgetId) => {
    const newVisibility = {
      ...visibility,
      [widgetId]: !visibility[widgetId],
    };
    setVisibility(newVisibility);
    saveWidgetVisibility(newVisibility);
    onVisibilityChange?.(newVisibility);
  };

  const handleResetToDefault = () => {
    const defaultVisibility = getDefaultWidgetVisibility();
    setVisibility(defaultVisibility);
    saveWidgetVisibility(defaultVisibility);
    onVisibilityChange?.(defaultVisibility);
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="h-9 w-9 p-0"
        aria-label="Настройки виджетов"
      >
        <Settings className="h-5 w-5" />
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Настройка панели"
        size="sm"
      >
        <div className="space-y-1">
          <p className="mb-4 text-sm text-[rgb(var(--color-text-secondary))]">
            Выберите виджеты для отображения на панели управления
          </p>

          <div className="space-y-2">
            {WIDGETS_CONFIG.map((widget) => (
              <label
                key={widget.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-[rgb(var(--color-surface-elevated))]"
              >
                <div
                  className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                    visibility[widget.id]
                      ? 'border-[rgb(var(--color-accent))] bg-[rgb(var(--color-accent))]'
                      : 'border-[rgb(var(--color-border))]'
                  }`}
                >
                  {visibility[widget.id] && <Check className="h-3 w-3 text-white" />}
                </div>
                <input
                  type="checkbox"
                  checked={visibility[widget.id]}
                  onChange={() => handleToggle(widget.id)}
                  className="sr-only"
                />
                <span className="text-sm text-[rgb(var(--color-text))]">{widget.label}</span>
              </label>
            ))}
          </div>

          <div className="mt-6 flex justify-end gap-2 border-t border-[rgb(var(--color-border))] pt-4">
            <Button variant="ghost" size="sm" onClick={handleResetToDefault}>
              Сбросить
            </Button>
            <Button variant="primary" size="sm" onClick={() => setIsOpen(false)}>
              Готово
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
