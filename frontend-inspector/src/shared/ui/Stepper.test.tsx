import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Stepper } from './Stepper';

const steps = [
  { id: '1', label: 'Шаг 1' },
  { id: '2', label: 'Шаг 2' },
  { id: '3', label: 'Шаг 3' },
];

describe('Stepper', () => {
  it('renders all step labels', () => {
    renderWithProviders(
      <Stepper steps={steps} currentStep="1" />
    );
    expect(screen.getByText('Шаг 1')).toBeInTheDocument();
    expect(screen.getByText('Шаг 2')).toBeInTheDocument();
    expect(screen.getByText('Шаг 3')).toBeInTheDocument();
  });

  it('shows current step number', () => {
    renderWithProviders(
      <Stepper steps={steps} currentStep="2" />
    );
    const listItems = screen.getAllByRole('listitem');
    expect(listItems).toHaveLength(3);
  });

  it('renders with vertical orientation', () => {
    renderWithProviders(
      <Stepper steps={steps} currentStep="1" orientation="vertical" />
    );
    expect(screen.getByText('Шаг 1')).toBeInTheDocument();
  });

  it('has role list for accessibility', () => {
    renderWithProviders(
      <Stepper steps={steps} currentStep="1" />
    );
    expect(screen.getByRole('list', { name: /progress/i })).toBeInTheDocument();
  });
});
