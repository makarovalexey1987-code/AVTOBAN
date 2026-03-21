import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { FilterPresets } from './FilterPresets';

describe('FilterPresets', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders presets button', () => {
    renderWithProviders(
      <FilterPresets
        storageKey="test-presets"
        currentFilters={{}}
        onApply={vi.fn()}
      />
    );
    expect(screen.getByText('Пресеты')).toBeInTheDocument();
  });

  it('shows empty state when no presets', () => {
    renderWithProviders(
      <FilterPresets
        storageKey="test-presets"
        currentFilters={{}}
        onApply={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('Пресеты'));
    expect(screen.getByText('Нет сохраненных пресетов')).toBeInTheDocument();
  });

  it('shows save button when dropdown open', () => {
    renderWithProviders(
      <FilterPresets
        storageKey="test-presets"
        currentFilters={{ search: 'test' }}
        onApply={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('Пресеты'));
    expect(screen.getByText('Сохранить текущий')).toBeInTheDocument();
  });

  it('allows creating preset when filters active', async () => {
    const onApply = vi.fn();
    renderWithProviders(
      <FilterPresets
        storageKey="test-presets"
        currentFilters={{ search: 'query' }}
        onApply={onApply}
      />
    );
    fireEvent.click(screen.getByText('Пресеты'));
    fireEvent.click(screen.getByText('Сохранить текущий'));
    const input = screen.getByPlaceholderText('Название пресета');
    fireEvent.change(input, { target: { value: 'Мой пресет' } });
    fireEvent.click(screen.getByText('Сохранить'));
    expect(screen.getByText('Мой пресет')).toBeInTheDocument();
  });
});
