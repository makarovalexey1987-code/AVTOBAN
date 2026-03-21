import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'danger';
  disabled?: boolean;
}

interface DropdownMenuDivider {
  type: 'divider';
}

type DropdownMenuItemOrDivider = DropdownMenuItem | DropdownMenuDivider;

interface DropdownMenuProps {
  trigger: ReactNode;
  items: DropdownMenuItemOrDivider[];
  align?: 'left' | 'right';
  className?: string;
}

function isDivider(item: DropdownMenuItemOrDivider): item is DropdownMenuDivider {
  return 'type' in item && item.type === 'divider';
}

export function DropdownMenu({
  trigger,
  items,
  align = 'right',
  className,
}: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleItemClick = useCallback(
    (item: DropdownMenuItem) => {
      if (item.disabled) return;
      item.onClick?.();
      handleClose();
    },
    [handleClose]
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
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      <div onClick={handleToggle} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-2 min-w-[180px] rounded-xl',
            'border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]',
            'py-1 shadow-lg backdrop-blur',
            'animate-in fade-in-0 zoom-in-95',
            align === 'right' ? 'right-0' : 'left-0'
          )}
          role="menu"
        >
          {items.map((item, index) => {
            if (isDivider(item)) {
              return (
                <div
                  key={`divider-${index}`}
                  className="my-1 border-t border-[rgb(var(--color-border))]"
                  role="separator"
                />
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => handleItemClick(item)}
                className={cn(
                  'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm',
                  'transition-colors duration-150',
                  'focus:outline-none',
                  item.disabled && 'cursor-not-allowed opacity-50',
                  item.variant === 'danger'
                    ? 'text-danger-400 hover:bg-danger-500/10 focus:bg-danger-500/10'
                    : 'text-[rgb(var(--color-text))] hover:bg-[rgb(var(--color-surface-soft))] focus:bg-[rgb(var(--color-surface-soft))]'
                )}
              >
                {item.icon && (
                  <span
                    className={cn(
                      'shrink-0',
                      item.variant === 'danger'
                        ? 'text-danger-400'
                        : 'text-[rgb(var(--color-text-secondary))]'
                    )}
                  >
                    {item.icon}
                  </span>
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
