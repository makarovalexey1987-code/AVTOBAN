import { useState, useCallback, useEffect, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

const STORAGE_KEY = 'dashboard_sections_state';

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

interface CollapsibleCardProps {
  id: string;
  title: string;
  icon?: ReactNode;
  badge?: string | number;
  /** Краткая мета-информация, отображаемая в свернутом состоянии под заголовком */
  collapsedMeta?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  onClick?: () => void;
}

export function CollapsibleCard({
  id,
  title,
  icon,
  badge,
  collapsedMeta,
  children,
  defaultOpen = false,
  className,
  onClick,
}: CollapsibleCardProps) {
  const [isOpen, setIsOpen] = useState(() => {
    const savedState = loadSectionsState();
    return savedState[id] !== undefined ? savedState[id] : defaultOpen;
  });

  useEffect(() => {
    const savedState = loadSectionsState();
    savedState[id] = isOpen;
    saveSectionsState(savedState);
  }, [id, isOpen]);

  const handleToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsOpen((prev) => !prev);
    },
    []
  );

  const handleHeaderClick = useCallback(
    (e: React.MouseEvent) => {
      if (onClick && !(e.target as HTMLElement).closest('button')) {
        onClick();
      }
    },
    [onClick]
  );

  return (
    <div
      className={cn(
        'rounded-2xl border border-[rgb(var(--color-border))] backdrop-blur transition-all duration-300',
        'bg-[rgb(var(--color-surface))]/65 shadow-glass overflow-hidden',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onClick={onClick ? handleHeaderClick : undefined}
        onKeyDown={
          onClick
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleHeaderClick(e as unknown as React.MouseEvent);
                }
              }
            : undefined
        }
        className={cn(
          'flex w-full flex-col text-left transition-colors duration-200',
          isOpen ? 'px-6 py-4' : 'px-4 py-2',
          onClick && 'hover:bg-[rgb(var(--color-surface-soft))]',
          'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[rgb(var(--color-accent))]/50'
        )}
      >
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {icon && (
              <span className="shrink-0 text-[rgb(var(--color-text-secondary))]">
                {icon}
              </span>
            )}
            <span
              className={cn(
                'truncate font-semibold tracking-tight text-[rgb(var(--color-text))]',
                isOpen ? 'text-lg' : 'text-base'
              )}
            >
              {title}
            </span>
            {badge !== undefined && badge !== null && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-[rgb(var(--color-accent))]/10 px-2.5 py-0.5 text-xs font-medium text-[rgb(var(--color-accent))]">
                {badge}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleToggle}
            className="shrink-0 rounded p-1 transition-colors hover:bg-[rgb(var(--color-surface-soft))]"
            aria-expanded={isOpen}
          >
            <ChevronDown
              className={cn(
                'h-5 w-5 text-[rgb(var(--color-text-secondary))] transition-transform duration-300',
                isOpen && 'rotate-180'
              )}
            />
          </button>
        </div>
        {!isOpen && collapsedMeta && (
          <div className="mt-1 truncate text-sm text-[rgb(var(--color-text-secondary))]">
            {collapsedMeta}
          </div>
        )}
      </div>
      <div
        className={cn(
          'grid transition-all duration-300 ease-in-out',
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-[rgb(var(--color-border))] p-6 pt-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
