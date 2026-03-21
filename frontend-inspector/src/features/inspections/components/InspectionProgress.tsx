import { Check, Clock, XCircle, Circle } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import type { InspectionStatus } from '../types';

interface InspectionProgressProps {
  status: InspectionStatus;
  className?: string;
}

type StepState = 'completed' | 'current' | 'pending' | 'cancelled';

interface Step {
  id: string;
  label: string;
  state: StepState;
}

function getSteps(statusCode: string): Step[] {
  const isCancelled = statusCode === 'CANCELLED';

  if (isCancelled) {
    return [
      {
        id: 'planned',
        label: 'Запланирован',
        state: 'completed',
      },
      {
        id: 'cancelled',
        label: 'Отменен',
        state: 'current',
      },
    ];
  }

  const steps: Step[] = [
    {
      id: 'planned',
      label: 'Запланирован',
      state: 'pending',
    },
    {
      id: 'in_progress',
      label: 'В работе',
      state: 'pending',
    },
    {
      id: 'completed',
      label: 'Завершен',
      state: 'pending',
    },
  ];

  switch (statusCode) {
    case 'PLANNED':
    case 'SCHEDULED':
    case 'INVITED':
    case 'CONFIRMED':
      steps[0].state = 'current';
      break;
    case 'IN_PROGRESS':
      steps[0].state = 'completed';
      steps[1].state = 'current';
      break;
    case 'COMPLETED':
      steps[0].state = 'completed';
      steps[1].state = 'completed';
      steps[2].state = 'current';
      break;
  }

  return steps;
}

function StepIcon({ state }: { state: StepState }) {
  switch (state) {
    case 'completed':
      return (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success-500 text-white">
          <Check className="h-4 w-4" />
        </div>
      );
    case 'current':
      return (
        <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary-500 bg-primary-500/20">
          <Clock className="h-4 w-4 text-primary-600" />
        </div>
      );
    case 'cancelled':
      return (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-danger-500 text-white">
          <XCircle className="h-4 w-4" />
        </div>
      );
    default:
      return (
        <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]">
          <Circle className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
        </div>
      );
  }
}

export function InspectionProgress({ status, className }: InspectionProgressProps) {
  const steps = getSteps(status.code);

  return (
    <div
      className={cn(
        'flex items-center rounded-xl bg-[rgb(var(--color-surface))] p-4',
        'border border-[rgb(var(--color-border))]',
        className
      )}
    >
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const isCompleted = step.state === 'completed';

        return (
          <div
            key={step.id}
            className={cn('flex items-center', !isLast && 'flex-1')}
          >
            <div className="flex flex-col items-center">
              <StepIcon state={step.state} />
              <span
                className={cn(
                  'mt-2 text-xs font-medium whitespace-nowrap',
                  step.state === 'current' || step.state === 'completed'
                    ? 'text-[rgb(var(--color-text))]'
                    : 'text-[rgb(var(--color-text-secondary))]',
                  step.state === 'cancelled' && 'text-danger-600'
                )}
              >
                {step.label}
              </span>
            </div>

            {!isLast && (
              <div
                className={cn(
                  'mx-3 h-0.5 flex-1 min-w-[40px]',
                  isCompleted
                    ? 'bg-success-500'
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
