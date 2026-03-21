import { useState, useCallback, useEffect, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

const STORAGE_KEY = 'analytics_sections_state';

interface SectionState {
  [sectionId: string]: boolean;
}

function loadSectionsState(): SectionState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function saveSectionsState(state: SectionState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage not available
  }
}

interface AnalyticsSectionProps {
  id: string;
  title: string;
  icon?: ReactNode;
  badge?: string | number;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export function AnalyticsSection({
  id,
  title,
  icon,
  badge,
  children,
  defaultOpen = false,
  className,
}: AnalyticsSectionProps) {
  const [isOpen, setIsOpen] = useState(() => {
    const savedState = loadSectionsState();
    return savedState[id] !== undefined ? savedState[id] : defaultOpen;
  });

  useEffect(() => {
    const savedState = loadSectionsState();
    savedState[id] = isOpen;
    saveSectionsState(savedState);
  }, [id, isOpen]);

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return (
    <div
      className={cn(
        'rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/65',
        'overflow-hidden transition-all duration-300',
        className
      )}
    >
      <button
        type="button"
        onClick={handleToggle}
        className={cn(
          'flex w-full items-center justify-between px-5 py-4',
          'text-left transition-colors duration-200',
          'hover:bg-[rgb(var(--color-surface-soft))]',
          'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[rgb(var(--color-accent))]/50'
        )}
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          {icon && (
            <span className="text-[rgb(var(--color-text-secondary))]">
              {icon}
            </span>
          )}
          <span className="text-lg font-semibold text-[rgb(var(--color-text))]">
            {title}
          </span>
          {badge !== undefined && (
            <span className="inline-flex items-center rounded-full bg-[rgb(var(--color-accent))]/10 px-2.5 py-0.5 text-xs font-medium text-[rgb(var(--color-accent))]">
              {badge}
            </span>
          )}
        </div>
        <ChevronDown
          className={cn(
            'h-5 w-5 text-[rgb(var(--color-text-secondary))] transition-transform duration-300',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      <div
        className={cn(
          'grid transition-all duration-300 ease-in-out',
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-[rgb(var(--color-border))] p-5">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
