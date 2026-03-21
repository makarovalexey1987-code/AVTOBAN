import { cn } from '@/shared/lib/cn';

export interface FilterChipOption {
  id: number | string;
  name: string;
  color?: string;
}

interface FilterChipsProps {
  label?: string;
  options: FilterChipOption[];
  value?: number | string;
  onChange: (value: number | string | undefined) => void;
  allLabel?: string;
  className?: string;
}

export function FilterChips({
  label,
  options,
  value,
  onChange,
  allLabel = 'Все',
  className,
}: FilterChipsProps) {
  const handleClick = (optionId: number | string | undefined) => {
    if (optionId === value) {
      onChange(undefined);
    } else {
      onChange(optionId);
    }
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <span className="text-xs font-medium text-[rgb(var(--color-text-secondary))]">
          {label}
        </span>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleClick(undefined)}
          className={cn(
            'rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200',
            value === undefined
              ? 'bg-primary-500 text-white shadow-sm'
              : 'bg-[rgb(var(--color-surface-soft))] text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface))] hover:text-[rgb(var(--color-text))]'
          )}
        >
          {allLabel}
        </button>
        {options.map((option) => {
          const isSelected = value === option.id;
          const hasColor = option.color && isSelected;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleClick(option.id)}
              className={cn(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200',
                isSelected
                  ? 'shadow-sm'
                  : 'bg-[rgb(var(--color-surface-soft))] text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface))] hover:text-[rgb(var(--color-text))]'
              )}
              style={
                hasColor
                  ? {
                      backgroundColor: `${option.color}25`,
                      color: option.color,
                      borderColor: option.color,
                    }
                  : isSelected
                    ? { backgroundColor: 'rgb(var(--color-primary-500))', color: 'white' }
                    : undefined
              }
            >
              {option.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
