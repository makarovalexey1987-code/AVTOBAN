import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const textareaId = id || props.name;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'w-full rounded-xl border bg-[rgb(var(--color-surface))]/75 px-3 py-2.5 text-sm text-[rgb(var(--color-text))]',
            'placeholder:text-[rgb(var(--color-text-secondary))]',
            'transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-0',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'min-h-[100px] resize-y',
            error
              ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20'
              : 'border-[rgb(var(--color-border))] focus:border-accent-400 focus:ring-accent-400/25',
            className
          )}
          {...props}
        />
        {error && <p className="mt-1.5 text-sm text-danger-400">{error}</p>}
        {hint && !error && (
          <p className="mt-1.5 text-sm text-[rgb(var(--color-text-secondary))]">{hint}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
