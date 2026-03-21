import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';
import { Input } from './Input';
import type { FilterPreset } from './FilterPresets';

export interface QuickFiltersPreset<T = object> {
  id: string;
  name: string;
  filters: T;
}

function normalizeFilters<T extends object>(f: T): string {
  const entries = Object.entries(f)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify(Object.fromEntries(entries));
}

function filtersMatch<T extends object>(
  a: T,
  b: T
): boolean {
  return normalizeFilters(a) === normalizeFilters(b);
}

interface QuickFiltersBarProps<T extends object> {
  systemPresets: QuickFiltersPreset<T>[];
  currentFilters: T;
  onApply: (filters: T) => void;
  storageKey: string;
  className?: string;
}

export function QuickFiltersBar<T extends object>({
  systemPresets,
  currentFilters,
  onApply,
  storageKey,
  className,
}: QuickFiltersBarProps<T>) {
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [presets, setPresets] = useState<FilterPreset<T>[]>([]);
  const saveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        setPresets(JSON.parse(stored) as FilterPreset<T>[]);
      } catch {
        setPresets([]);
      }
    }
  }, [storageKey]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (saveRef.current && !saveRef.current.contains(event.target as Node)) {
        setIsSaveOpen(false);
        setNewPresetName('');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const savePresets = (newPresets: FilterPreset<T>[]) => {
    setPresets(newPresets);
    localStorage.setItem(storageKey, JSON.stringify(newPresets));
  };

  const hasActiveFilters = Object.values(currentFilters).some(
    (v) => v !== undefined && v !== null && v !== ''
  );

  const handleSave = () => {
    if (!newPresetName.trim()) return;
    if (!hasActiveFilters) return;

    const newPreset: FilterPreset<T> = {
      id: Date.now().toString(),
      name: newPresetName.trim(),
      filters: { ...currentFilters },
    };
    savePresets([...presets, newPreset]);
    setNewPresetName('');
    setIsSaveOpen(false);
  };

  const handleDelete = (id: string) => {
    savePresets(presets.filter((p) => p.id !== id));
  };

  const handleApply = (filters: T) => {
    onApply(filters);
  };

  const chipBase =
    'rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200';
  const chipInactive =
    'bg-[rgb(var(--color-surface-soft))] text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface))] hover:text-[rgb(var(--color-text))]';
  const chipActive =
    'bg-primary-500 text-white shadow-sm';

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {systemPresets.map((preset) => {
        const isActive = filtersMatch(currentFilters, preset.filters);
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => handleApply(preset.filters)}
            className={cn(chipBase, isActive ? chipActive : chipInactive)}
          >
            {preset.name}
          </button>
        );
      })}

      {presets.map((preset) => {
        const isActive = filtersMatch(currentFilters, preset.filters);
        return (
          <div
            key={preset.id}
            className="group relative inline-flex items-center"
          >
            <button
              type="button"
              onClick={() => handleApply(preset.filters)}
              className={cn(chipBase, isActive ? chipActive : chipInactive)}
            >
              {preset.name}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(preset.id);
              }}
              className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[rgb(var(--color-surface))] text-[rgb(var(--color-text-secondary))] opacity-0 shadow-sm transition-opacity hover:bg-danger-500/20 hover:text-danger-500 group-hover:opacity-100"
              aria-label="Удалить пресет"
            >
              <Trash2 className="h-2.5 w-2.5" />
            </button>
          </div>
        );
      })}

      <div ref={saveRef} className="relative">
        {isSaveOpen ? (
          <div className="flex items-center gap-2 rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] px-2 py-1 shadow-sm">
            <Input
              type="text"
              placeholder="Название"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
                if (e.key === 'Escape') {
                  setIsSaveOpen(false);
                  setNewPresetName('');
                }
              }}
              className="h-7 w-32 border-0 bg-transparent py-0 text-sm focus:ring-0"
              autoFocus
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsSaveOpen(false);
                setNewPresetName('');
              }}
              className="h-6 px-2 text-xs"
            >
              Отмена
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              disabled={!newPresetName.trim()}
              className="h-6 px-2 text-xs"
            >
              Сохранить
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsSaveOpen(true)}
            disabled={!hasActiveFilters}
            className={cn(
              chipBase,
              'flex items-center gap-1',
              hasActiveFilters
                ? 'border border-dashed border-[rgb(var(--color-border))] text-[rgb(var(--color-text-secondary))] hover:border-primary-500 hover:text-primary-500'
                : 'cursor-not-allowed border border-dashed border-[rgb(var(--color-border))]/50 text-[rgb(var(--color-text-secondary))]/50'
            )}
          >
            <Plus className="h-3.5 w-3.5" />
            Сохранить текущий
          </button>
        )}
      </div>
    </div>
  );
}
