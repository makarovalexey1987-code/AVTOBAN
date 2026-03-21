import { useState, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Accordion } from './Accordion';

interface LegendItemBase {
  id: string;
  label: string;
  description?: string;
}

interface LegendRowItem extends LegendItemBase {
  kind: 'row';
  accentClassName: string;
}

interface LegendIconItem extends LegendItemBase {
  kind: 'icon';
  icon: ReactNode;
  accentClassName?: string;
  iconContainerClassName?: string;
}

export type LegendItem = LegendRowItem | LegendIconItem;

interface LegendAccordionProps {
  items: LegendItem[];
  title?: string;
  defaultOpen?: boolean;
  className?: string;
}

function LegendPreview({ item }: { item: LegendItem }) {
  if (item.kind === 'row') {
    return (
      <div
        aria-hidden
        className={cn(
          'h-9 w-14 shrink-0 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/60',
          'border-l-4',
          item.accentClassName
        )}
      />
    );
  }

  return (
    <div
      aria-hidden
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgb(var(--color-surface-soft))]',
        item.accentClassName,
        item.iconContainerClassName
      )}
    >
      {item.icon}
    </div>
  );
}

export function LegendAccordion({
  items,
  title = 'Условные обозначения',
  defaultOpen = false,
  className,
}: LegendAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Accordion
      defaultOpen={defaultOpen}
      onToggle={setIsOpen}
      className={className}
      title={
        <div className="flex min-w-0 items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-[rgb(var(--color-text-secondary))]" />
          <span>{title}</span>
          <span className="hidden text-xs font-normal text-[rgb(var(--color-text-secondary))] sm:inline">
            {isOpen ? 'Скрыть' : 'Показать'}
          </span>
        </div>
      }
    >
      <div className="flex flex-wrap gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex min-w-[220px] flex-1 items-start gap-3 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/40 px-3 py-2"
          >
            <LegendPreview item={item} />
            <div className="min-w-0">
              <div className="text-sm font-medium text-[rgb(var(--color-text))]">{item.label}</div>
              {item.description && (
                <div className="text-xs text-[rgb(var(--color-text-secondary))]">
                  {item.description}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </Accordion>
  );
}
