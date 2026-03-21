import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AlertTriangle } from 'lucide-react';
import { LegendAccordion, type LegendItem } from './LegendAccordion';

const items: LegendItem[] = [
  {
    id: 'today',
    kind: 'row',
    label: 'Сегодня',
    description: 'Осмотр назначен на текущую дату',
    accentClassName: 'border-l-primary-500',
  },
  {
    id: 'urgent',
    kind: 'icon',
    label: 'Срок до 3 дней',
    description: 'Требует внимания',
    icon: <AlertTriangle className="h-4 w-4" />,
    accentClassName: 'text-warning-600',
  },
];

describe('LegendAccordion', () => {
  it('renders title and legend items', () => {
    render(<LegendAccordion items={items} />);

    expect(screen.getByRole('button', { name: /условные обозначения/i })).toBeInTheDocument();
    expect(screen.getByText('Сегодня')).toBeInTheDocument();
    expect(screen.getByText('Срок до 3 дней')).toBeInTheDocument();
  });

  it('updates helper text when toggled', () => {
    render(<LegendAccordion items={items} />);

    const button = screen.getByRole('button', { name: /условные обозначения/i });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Показать')).toBeInTheDocument();

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Скрыть')).toBeInTheDocument();
  });
});
