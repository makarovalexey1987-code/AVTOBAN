import { useEffect, useCallback, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  position?: 'left' | 'right' | 'bottom';
  size?: 'sm' | 'md' | 'lg';
}

const sizeStyles = {
  sm: 'w-72',
  md: 'w-96',
  lg: 'w-[480px]',
};

const positionStyles = {
  left: 'left-0 top-0 h-full',
  right: 'right-0 top-0 h-full',
  bottom: 'bottom-0 left-0 right-0 h-auto max-h-[80vh]',
};

const transformStyles = {
  left: {
    open: 'translate-x-0',
    closed: '-translate-x-full',
  },
  right: {
    open: 'translate-x-0',
    closed: 'translate-x-full',
  },
  bottom: {
    open: 'translate-y-0',
    closed: 'translate-y-full',
  },
};

export function Drawer({
  isOpen,
  onClose,
  title,
  children,
  position = 'bottom',
  size = 'md',
}: DrawerProps) {
  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleEscape]);

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/50 transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          'fixed z-50 bg-[rgb(var(--color-bg))] shadow-xl transition-transform duration-300',
          position === 'bottom' ? 'rounded-t-xl w-full' : sizeStyles[size],
          positionStyles[position],
          isOpen ? transformStyles[position].open : transformStyles[position].closed
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'drawer-title' : undefined}
      >
        <div className="flex h-full flex-col">
          {position === 'bottom' && (
            <div className="flex justify-center py-2">
              <div className="h-1 w-12 rounded-full bg-secondary-300 dark:bg-secondary-600" />
            </div>
          )}
          <div className="flex items-center justify-between border-b border-[rgb(var(--color-border))] px-4 py-3">
            {title && (
              <h2 id="drawer-title" className="text-lg font-semibold text-[rgb(var(--color-text))]">
                {title}
              </h2>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="ml-auto h-8 w-8 p-0"
              aria-label="Закрыть"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{children}</div>
        </div>
      </div>
    </>
  );
}
