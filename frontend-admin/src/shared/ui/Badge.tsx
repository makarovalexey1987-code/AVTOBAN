import { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/shared/lib/cn';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'error'
  | 'accent';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:
    'border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/70 text-[rgb(var(--color-text-secondary))]',
  primary: 'bg-primary-700/35 text-primary-100',
  secondary:
    'border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-soft))]/70 text-[rgb(var(--color-text-secondary))]',
  success: 'bg-success-600/25 text-success-200',
  warning: 'bg-warning-600/25 text-warning-100',
  danger: 'bg-danger-600/25 text-danger-200',
  error: 'bg-danger-600/25 text-danger-200',
  accent: 'bg-accent-gradient text-white',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
          variantStyles[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';
