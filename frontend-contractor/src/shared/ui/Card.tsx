import { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/shared/lib/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'bordered' | 'elevated' | 'accent' | 'panel';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-2xl border p-4 backdrop-blur transition-all duration-300',
          'bg-[rgb(var(--color-surface))]/65 shadow-glass',
          {
            'border-[rgb(var(--color-border))]': variant === 'default' || variant === 'bordered',
            'border-[rgb(var(--color-accent))]/30 bg-[rgb(var(--color-surface))]/75 shadow-glow':
              variant === 'accent',
            'border-[rgba(var(--color-border),0.72)] bg-[rgb(var(--color-surface))]/80 shadow-[0_20px_45px_rgba(4,12,24,0.24)] backdrop-blur-sm':
              variant === 'panel',
            'hover:-translate-y-1 hover:border-[rgb(var(--color-accent))]/35 hover:shadow-glow':
              variant === 'elevated',
          },
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('mb-3', className)} {...props} />
  )
);

CardHeader.displayName = 'CardHeader';

interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {}

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-base font-semibold tracking-tight text-[rgb(var(--color-text))]', className)}
      {...props}
    />
  )
);

CardTitle.displayName = 'CardTitle';

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {}

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, ...props }, ref) => <div ref={ref} className={cn('', className)} {...props} />
);

CardContent.displayName = 'CardContent';

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('mt-3 flex items-center gap-2', className)} {...props} />
  )
);

CardFooter.displayName = 'CardFooter';
