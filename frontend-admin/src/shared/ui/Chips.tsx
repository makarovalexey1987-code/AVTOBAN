import { useCallback } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface ChipOption {
  id: string;
  label: string;
  color?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
}

interface ChipsProps {
  options: ChipOption[];
  selected: string | string[];
  onChange: (selected: string | string[]) => void;
  multiple?: boolean;
  className?: string;
}

const colorStyles: Record<NonNullable<ChipOption['color']>, { base: string; active: string }> = {
  default: {
    base: 'border-[rgb(var(--color-border))] text-[rgb(var(--color-text-secondary))] hover:border-[rgb(var(--color-text-secondary))]',
    active: 'border-[rgb(var(--color-accent))] bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]',
  },
  primary: {
    base: 'border-primary-500/30 text-primary-400 hover:border-primary-500/50',
    active: 'border-primary-500 bg-primary-500/15 text-primary-400',
  },
  success: {
    base: 'border-success-500/30 text-success-400 hover:border-success-500/50',
    active: 'border-success-500 bg-success-500/15 text-success-400',
  },
  warning: {
    base: 'border-warning-500/30 text-warning-400 hover:border-warning-500/50',
    active: 'border-warning-500 bg-warning-500/15 text-warning-400',
  },
  danger: {
    base: 'border-danger-500/30 text-danger-400 hover:border-danger-500/50',
    active: 'border-danger-500 bg-danger-500/15 text-danger-400',
  },
  info: {
    base: 'border-info-500/30 text-info-400 hover:border-info-500/50',
    active: 'border-info-500 bg-info-500/15 text-info-400',
  },
};

export function Chips({
  options,
  selected,
  onChange,
  multiple = false,
  className,
}: ChipsProps) {
  const isSelected = useCallback(
    (id: string) => {
      if (multiple) {
        return Array.isArray(selected) && selected.includes(id);
      }
      return selected === id;
    },
    [selected, multiple]
  );

  const handleClick = useCallback(
    (id: string) => {
      if (multiple) {
        const currentSelected = Array.isArray(selected) ? selected : [];
        if (currentSelected.includes(id)) {
          onChange(currentSelected.filter((item) => item !== id));
        } else {
          onChange([...currentSelected, id]);
        }
      } else {
        onChange(selected === id ? '' : id);
      }
    },
    [selected, multiple, onChange]
  );

  return (
    <div className={cn('flex flex-wrap gap-2', className)} role="group">
      {options.map((option) => {
        const color = option.color || 'default';
        const active = isSelected(option.id);
        const styles = colorStyles[color];

        return (
          <button
            key={option.id}
            type="button"
            onClick={() => handleClick(option.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5',
              'text-sm font-medium transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/50 focus:ring-offset-0',
              active ? styles.active : styles.base
            )}
            aria-pressed={active}
          >
            {active && multiple && <Check className="h-3.5 w-3.5" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
