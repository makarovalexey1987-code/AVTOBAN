import { useState, useCallback, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface AccordionProps {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  onToggle?: (isOpen: boolean) => void;
  className?: string;
}

export function Accordion({
  title,
  children,
  defaultOpen = false,
  onToggle,
  className,
}: AccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const handleToggle = useCallback(() => {
    const newState = !isOpen;
    setIsOpen(newState);
    onToggle?.(newState);
  }, [isOpen, onToggle]);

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
          'flex w-full items-center justify-between px-4 py-3',
          'text-left text-[rgb(var(--color-text))] transition-colors duration-200',
          'hover:bg-[rgb(var(--color-surface-soft))]',
          'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[rgb(var(--color-accent))]/50'
        )}
        aria-expanded={isOpen}
      >
        <span className="font-medium">{title}</span>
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
          <div className="border-t border-[rgb(var(--color-border))] px-4 py-3">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AccordionGroupProps {
  children: ReactNode;
  className?: string;
}

export function AccordionGroup({ children, className }: AccordionGroupProps) {
  return <div className={cn('space-y-2', className)}>{children}</div>;
}
