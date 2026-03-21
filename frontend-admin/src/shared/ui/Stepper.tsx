import { Check } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface Step {
  id: string;
  label: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function Stepper({
  steps,
  currentStep,
  orientation = 'horizontal',
  className,
}: StepperProps) {
  const currentIndex = steps.findIndex((step) => step.id === currentStep);

  return (
    <div
      className={cn(
        orientation === 'horizontal' ? 'flex items-center' : 'flex flex-col',
        className
      )}
      role="list"
      aria-label="Progress"
    >
      {steps.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === steps.length - 1;

        return (
          <div
            key={step.id}
            className={cn(
              orientation === 'horizontal'
                ? 'flex flex-1 items-center'
                : 'flex items-start',
              isLast && 'flex-none'
            )}
            role="listitem"
          >
            <div
              className={cn(
                orientation === 'vertical' && 'flex flex-col items-center'
              )}
            >
              <div className="flex items-center">
                <div
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    'text-sm font-semibold transition-all duration-300',
                    isCompleted &&
                      'bg-[rgb(var(--color-accent))] text-white',
                    isCurrent &&
                      'border-2 border-[rgb(var(--color-accent))] bg-[rgb(var(--color-accent))]/20 text-[rgb(var(--color-accent))]',
                    !isCompleted &&
                      !isCurrent &&
                      'border-2 border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] text-[rgb(var(--color-text-secondary))]'
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {orientation === 'horizontal' && (
                  <span
                    className={cn(
                      'ml-3 text-sm font-medium transition-colors duration-200',
                      isCurrent || isCompleted
                        ? 'text-[rgb(var(--color-text))]'
                        : 'text-[rgb(var(--color-text-secondary))]'
                    )}
                  >
                    {step.label}
                  </span>
                )}
              </div>

              {orientation === 'vertical' && (
                <span
                  className={cn(
                    'mt-2 text-center text-sm font-medium transition-colors duration-200',
                    isCurrent || isCompleted
                      ? 'text-[rgb(var(--color-text))]'
                      : 'text-[rgb(var(--color-text-secondary))]'
                  )}
                >
                  {step.label}
                </span>
              )}
            </div>

            {!isLast && (
              <div
                className={cn(
                  'transition-colors duration-300',
                  orientation === 'horizontal'
                    ? 'mx-4 h-0.5 flex-1'
                    : 'ml-4 mt-2 h-8 w-0.5',
                  isCompleted
                    ? 'bg-[rgb(var(--color-accent))]'
                    : 'bg-[rgb(var(--color-border))]'
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
