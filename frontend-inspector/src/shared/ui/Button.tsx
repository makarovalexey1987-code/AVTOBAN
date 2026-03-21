import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'ghost'
  | 'accent'
  | 'outline'
  | 'outline-light'
  | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-accent-gradient text-white shadow-glow hover:-translate-y-0.5 hover:brightness-110 focus:ring-accent-400',
  secondary:
    'border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/80 text-[rgb(var(--color-text))] hover:bg-[rgb(var(--color-surface-soft))] focus:ring-primary-400',
  danger:
    'bg-danger-600 text-white hover:-translate-y-0.5 hover:bg-danger-500 focus:ring-danger-400',
  ghost:
    'border border-transparent bg-transparent text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface))]/70 hover:text-[rgb(var(--color-text))] focus:ring-primary-400',
  accent: 'bg-accent-500 text-white hover:-translate-y-0.5 hover:bg-accent-400 focus:ring-accent-400',
  outline:
    'border border-[rgb(var(--color-border))] bg-transparent text-[rgb(var(--color-text))] hover:bg-[rgb(var(--color-surface))]/70 focus:ring-primary-400',
  'outline-light':
    'border border-[rgb(var(--color-accent))]/60 bg-transparent text-[rgb(var(--color-text))] hover:border-[rgb(var(--color-accent-soft))] hover:bg-[rgb(var(--color-accent))]/10 focus:ring-accent-400',
  success:
    'bg-success-600 text-white hover:-translate-y-0.5 hover:bg-success-500 focus:ring-success-400',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-300',
          'focus:outline-none focus:ring-2 focus:ring-offset-0',
          'disabled:pointer-events-none disabled:opacity-50',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
