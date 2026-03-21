import { useState, useRef, useEffect } from 'react';
import { Bookmark, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';
import { Input } from './Input';

export interface FilterPreset<T = Record<string, unknown>> {
  id: string;
  name: string;
  filters: T;
}

interface FilterPresetsProps<T> {
  storageKey: string;
  currentFilters: T;
  onApply: (filters: T) => void;
  className?: string;
}

export function FilterPresets<T extends Record<string, unknown>>({
  storageKey,
  currentFilters,
  onApply,
  className,
}: FilterPresetsProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [presets, setPresets] = useState<FilterPreset<T>[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        setPresets(JSON.parse(stored));
      } catch {
        setPresets([]);
      }
    }
  }, [storageKey]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setIsCreating(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const savePresets = (newPresets: FilterPreset<T>[]) => {
    setPresets(newPresets);
    localStorage.setItem(storageKey, JSON.stringify(newPresets));
  };

  const handleSave = () => {
    if (!newPresetName.trim()) return;

    const hasActiveFilters = Object.values(currentFilters).some(
      (v) => v !== undefined && v !== ''
    );

    if (!hasActiveFilters) return;

    const newPreset: FilterPreset<T> = {
      id: Date.now().toString(),
      name: newPresetName.trim(),
      filters: { ...currentFilters },
    };

    savePresets([...presets, newPreset]);
    setNewPresetName('');
    setIsCreating(false);
  };

  const handleDelete = (id: string) => {
    savePresets(presets.filter((p) => p.id !== id));
  };

  const handleApply = (preset: FilterPreset<T>) => {
    onApply(preset.filters);
    setIsOpen(false);
  };

  const hasActiveFilters = Object.values(currentFilters).some(
    (v) => v !== undefined && v !== ''
  );

  return (
    <div ref={dropdownRef} className={cn('relative', className)}>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="text-[rgb(var(--color-text-secondary))]"
      >
        <Bookmark className="mr-1.5 h-4 w-4" />
        <span className="hidden sm:inline">Пресеты</span>
        <ChevronDown
          className={cn(
            'ml-1 h-4 w-4 transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </Button>

      {isOpen && (
        <div
          className={cn(
            'absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-[rgb(var(--color-border))]',
            'bg-[rgb(var(--color-surface))] p-2 shadow-lg backdrop-blur-sm',
            'animate-in fade-in-0 zoom-in-95 duration-200'
          )}
        >
          {presets.length === 0 && !isCreating && (
            <p className="px-2 py-3 text-center text-sm text-[rgb(var(--color-text-secondary))]">
              Нет сохраненных пресетов
            </p>
          )}

          {presets.length > 0 && (
            <div className="mb-2 max-h-48 space-y-1 overflow-y-auto">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="group flex items-center justify-between rounded-lg px-2 py-2 hover:bg-[rgb(var(--color-surface-soft))]"
                >
                  <button
                    type="button"
                    onClick={() => handleApply(preset)}
                    className="flex-1 text-left text-sm text-[rgb(var(--color-text))]"
                  >
                    {preset.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(preset.id)}
                    className="ml-2 rounded p-1 text-[rgb(var(--color-text-secondary))] opacity-0 transition-opacity hover:bg-danger-500/10 hover:text-danger-500 group-hover:opacity-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {isCreating ? (
            <div className="border-t border-[rgb(var(--color-border))] pt-2">
              <Input
                type="text"
                placeholder="Название пресета"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                className="mb-2"
                autoFocus
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsCreating(false)}
                  className="flex-1"
                >
                  Отмена
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSave}
                  disabled={!newPresetName.trim()}
                  className="flex-1"
                >
                  Сохранить
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsCreating(true)}
              disabled={!hasActiveFilters}
              className={cn(
                'flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed px-3 py-2 text-sm transition-colors',
                hasActiveFilters
                  ? 'border-[rgb(var(--color-border))] text-[rgb(var(--color-text-secondary))] hover:border-primary-500 hover:text-primary-500'
                  : 'cursor-not-allowed border-[rgb(var(--color-border))]/50 text-[rgb(var(--color-text-secondary))]/50'
              )}
            >
              <Plus className="h-4 w-4" />
              Сохранить текущий
            </button>
          )}
        </div>
      )}
    </div>
  );
}
