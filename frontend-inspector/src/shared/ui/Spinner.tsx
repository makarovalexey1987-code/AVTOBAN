import { cn } from '@/shared/lib/cn';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-3',
};

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-primary-600 border-t-transparent',
        sizeStyles[size],
        className
      )}
      role="status"
      aria-label="Загрузка"
    />
  );
}

interface FullPageSpinnerProps {
  message?: string;
}

export function FullPageSpinner({ message }: FullPageSpinnerProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Spinner size="lg" />
      {message && (
        <p className="text-sm text-[rgb(var(--color-text-secondary))]">{message}</p>
      )}
    </div>
  );
}

interface InlineSpinnerProps {
  size?: 'sm' | 'md';
  message?: string;
  className?: string;
}

export function InlineSpinner({ size = 'sm', message, className }: InlineSpinnerProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Spinner size={size} />
      {message && (
        <span className="text-sm text-[rgb(var(--color-text-secondary))]">{message}</span>
      )}
    </div>
  );
}
