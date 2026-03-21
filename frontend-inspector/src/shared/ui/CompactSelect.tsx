import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export interface CompactSelectOption {
  id: number | string;
  name: string;
  color?: string;
}

interface CompactSelectProps {
  label?: string;
  options: CompactSelectOption[];
  value?: number | string;
  onChange: (value: number | string | undefined) => void;
  icon?: ReactNode;
  placeholder?: string;
  className?: string;
}

export function CompactSelect({
  label,
  options,
  value,
  onChange,
  icon,
  placeholder = 'Выберите',
  className,
}: CompactSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.id === value);
  const displayText = selectedOption?.name ?? placeholder;

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleSelect = useCallback(
    (optionId: number | string | undefined) => {
      onChange(optionId);
      handleClose();
    },
    [onChange, handleClose]
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, handleClose]);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex min-w-[140px] items-center gap-2 rounded-lg border border-[rgb(var(--color-border))]',
          'bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]',
          'hover:border-[rgb(var(--color-border))]/80 hover:bg-[rgb(var(--color-surface-soft))]',
          'transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-400/50'
        )}
      >
        {icon && (
          <span className="shrink-0 text-[rgb(var(--color-text-secondary))]">{icon}</span>
        )}
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-left',
            !selectedOption && 'text-[rgb(var(--color-text-secondary))]'
          )}
          style={
            selectedOption?.color
              ? { color: selectedOption.color }
              : undefined
          }
        >
          {displayText}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-[rgb(var(--color-text-secondary))] transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div
          className={cn(
            'absolute left-0 top-full z-50 mt-1 min-w-full rounded-xl',
            'border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]',
            'py-1 shadow-lg backdrop-blur',
            'animate-in fade-in-0 zoom-in-95'
          )}
          role="listbox"
        >
          <button
            type="button"
            role="option"
            aria-selected={value === undefined}
            onClick={() => handleSelect(undefined)}
            className={cn(
              'flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm',
              'transition-colors duration-150 hover:bg-[rgb(var(--color-surface-soft))]',
              'focus:outline-none focus:bg-[rgb(var(--color-surface-soft))]',
              value === undefined && 'bg-[rgb(var(--color-surface-soft))] font-medium'
            )}
          >
            {icon && (
              <span className="shrink-0 text-[rgb(var(--color-text-secondary))]">{icon}</span>
            )}
            <span className={cn(!value && 'text-[rgb(var(--color-text-secondary))]')}>
              {placeholder}
            </span>
          </button>
          {options.map((option) => {
            const isSelected = value === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(option.id)}
                className={cn(
                  'flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm',
                  'transition-colors duration-150 hover:bg-[rgb(var(--color-surface-soft))]',
                  'focus:outline-none focus:bg-[rgb(var(--color-surface-soft))]',
                  isSelected && 'bg-[rgb(var(--color-surface-soft))] font-medium'
                )}
                style={option.color ? { color: option.color } : undefined}
              >
                {option.color ? (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: option.color }}
                  />
                ) : (
                  <span className="w-2 shrink-0" aria-hidden />
                )}
                <span className="min-w-0 flex-1 truncate">{option.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
