import { useState, useRef, useEffect, type ReactNode } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';

interface AdvancedFiltersPanelProps {
  children: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  onReset?: () => void;
  activeCount?: number;
  className?: string;
}

export function AdvancedFiltersPanel({
  children,
  isOpen,
  onToggle,
  onReset,
  activeCount = 0,
  className,
}: AdvancedFiltersPanelProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(isOpen ? contentRef.current.scrollHeight : 0);
    }
  }, [isOpen, children]);

  return (
    <div className={cn('relative', className)}>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onToggle}
          className="relative"
        >
          <span>Еще фильтры</span>
          <ChevronDown
            className={cn(
              'ml-1 h-4 w-4 transition-transform duration-200',
              isOpen && 'rotate-180'
            )}
          />
          {activeCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-xs text-white">
              {activeCount}
            </span>
          )}
        </Button>

        {activeCount > 0 && onReset && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-[rgb(var(--color-text-secondary))]"
          >
            <X className="mr-1 h-4 w-4" />
            Сбросить
          </Button>
        )}
      </div>

      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ height }}
      >
        <div
          ref={contentRef}
          className={cn(
            'mt-3 rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/80 p-4',
            'backdrop-blur-sm'
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
