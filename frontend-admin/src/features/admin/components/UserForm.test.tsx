import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UserForm } from './UserForm';

vi.mock('../hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../hooks')>();
  return {
    ...actual,
    useRoles: () => ({
      data: [{ id: 1, name: 'Администратор', code: 'ADMIN', permissions: [] }],
      isLoading: false,
    }),
  };
});

describe('UserForm', () => {
  it('renders create form when no user', () => {
    render(
      <UserForm
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByText(/создание пользователя/i)).toBeInTheDocument();
    expect(screen.getAllByRole('textbox').length).toBeGreaterThan(0);
    expect(screen.getByText(/создать/i)).toBeInTheDocument();
  });

  it('renders edit form when user provided', () => {
    render(
      <UserForm
        user={{
          id: 1,
          email: 'test@test.com',
          first_name: 'Иван',
          last_name: 'Иванов',
          is_active: true,
          is_verified: true,
          roles: [],
          object_access: [],
          created_at: '',
        }}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByText(/редактирование пользователя/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue('test@test.com')).toBeInTheDocument();
    expect(screen.getByText(/сохранить/i)).toBeInTheDocument();
  });

  it('calls onCancel when cancel clicked', () => {
    const onCancel = vi.fn();
    render(<UserForm onSubmit={vi.fn()} onCancel={onCancel} />);
    fireEvent.click(screen.getByText(/отмена/i));
    expect(onCancel).toHaveBeenCalled();
  });

  it('shows validation error for required email', async () => {
    const onSubmit = vi.fn();
    render(<UserForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    fireEvent.click(screen.getByText(/создать/i));
    expect(await screen.findByText(/email обязателен/i)).toBeInTheDocument();
  });
});
