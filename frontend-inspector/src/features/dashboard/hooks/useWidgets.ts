import { useState, useCallback } from 'react';
import type { Widget } from '../types';

const DEFAULT_WIDGETS: Widget[] = [
  {
    id: 'status-summary',
    type: 'status-summary',
    title: 'Распределение по статусам',
    position: { x: 0, y: 0, w: 2, h: 2 },
  },
  {
    id: 'overdue-defects',
    type: 'overdue-defects',
    title: 'Просроченные дефекты',
    position: { x: 2, y: 0, w: 2, h: 2 },
  },
  {
    id: 'awaiting-response',
    type: 'awaiting-response',
    title: 'Ожидают реакции',
    position: { x: 0, y: 2, w: 2, h: 2 },
  },
  {
    id: 'on-review',
    type: 'on-review',
    title: 'На проверке',
    position: { x: 2, y: 2, w: 2, h: 2 },
  },
  {
    id: 'quick-actions',
    type: 'quick-actions',
    title: 'Быстрые действия',
    position: { x: 0, y: 4, w: 1, h: 1 },
  },
  {
    id: 'notifications-feed',
    type: 'notifications-feed',
    title: 'Уведомления',
    position: { x: 1, y: 4, w: 1, h: 2 },
  },
  {
    id: 'defects-dynamics',
    type: 'defects-dynamics',
    title: 'Динамика дефектов',
    position: { x: 2, y: 4, w: 2, h: 2 },
  },
  {
    id: 'recent-activity',
    type: 'recent-activity',
    title: 'Последняя активность',
    position: { x: 0, y: 5, w: 1, h: 2 },
  },
];

const STORAGE_KEY = 'dashboard_widgets';

function loadWidgets(): Widget[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore
  }
  return DEFAULT_WIDGETS;
}

function saveWidgets(widgets: Widget[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets));
  } catch {
    // ignore
  }
}

export function useWidgets() {
  const [widgets, setWidgets] = useState<Widget[]>(loadWidgets);

  const updateWidget = useCallback((id: string, updates: Partial<Widget>) => {
    setWidgets((prev) => {
      const updated = prev.map((w) => (w.id === id ? { ...w, ...updates } : w));
      saveWidgets(updated);
      return updated;
    });
  }, []);

  const resetWidgets = useCallback(() => {
    setWidgets(DEFAULT_WIDGETS);
    saveWidgets(DEFAULT_WIDGETS);
  }, []);

  const toggleWidget = useCallback((id: string) => {
    setWidgets((prev) => {
      const exists = prev.some((w) => w.id === id);
      let updated: Widget[];
      if (exists) {
        updated = prev.filter((w) => w.id !== id);
      } else {
        const defaultWidget = DEFAULT_WIDGETS.find((w) => w.id === id);
        if (defaultWidget) {
          updated = [...prev, defaultWidget];
        } else {
          updated = prev;
        }
      }
      saveWidgets(updated);
      return updated;
    });
  }, []);

  return {
    widgets,
    updateWidget,
    resetWidgets,
    toggleWidget,
    availableWidgets: DEFAULT_WIDGETS,
  };
}
