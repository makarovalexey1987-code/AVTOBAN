import { useForm } from 'react-hook-form';
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/shared/ui';
import type { AdminUser, CreateUserData, UpdateUserData } from '../types';
import { useRoles } from '../hooks';

interface UserFormProps {
  user?: AdminUser;
  onSubmit: (data: CreateUserData | UpdateUserData) => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

interface FormData {
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  position: string;
  organization: string;
  password: string;
  password_confirm: string;
  role: string;
}

function roleOptionValue(r: { id: number; name: string; code: string }) {
  return r.code || r.name;
}

function roleOptionLabel(r: { name: string; code: string; display_name?: string }) {
  return r.display_name ?? r.name;
}

export function UserForm({ user, onSubmit, onCancel, isLoading }: UserFormProps) {
  const isEdit = !!user;
  const { data: roles, isLoading: rolesLoading } = useRoles();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      email: user?.email || '',
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone: user?.phone || '',
      position: user?.position || '',
      organization: user?.organization || '',
      password: '',
      password_confirm: '',
      role: '',
    },
  });

  const password = watch('password');

  const onFormSubmit = (data: FormData) => {
    if (isEdit) {
      const updateData: UpdateUserData = {
        email: data.email,
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone || undefined,
        position: data.position || undefined,
        organization: data.organization || undefined,
      };
      onSubmit(updateData);
    } else {
      const createData: CreateUserData = {
        email: data.email,
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone || undefined,
        position: data.position || undefined,
        organization: data.organization || undefined,
        password: data.password,
        role: data.role,
      };
      onSubmit(createData);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEdit ? 'Редактирование пользователя' : 'Создание пользователя'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6" data-testid="user-form">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Email *
              </label>
              <Input
                type="email"
                {...register('email', {
                  required: 'Email обязателен',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Некорректный email',
                  },
                })}
                error={errors.email?.message}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Телефон
              </label>
              <Input
                type="tel"
                {...register('phone')}
                placeholder="+7 (999) 999-99-99"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Фамилия *
              </label>
              <Input
                {...register('last_name', { required: 'Фамилия обязательна' })}
                error={errors.last_name?.message}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Имя *
              </label>
              <Input
                {...register('first_name', { required: 'Имя обязательно' })}
                error={errors.first_name?.message}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Должность
              </label>
              <Input {...register('position')} />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                Организация
              </label>
              <Input {...register('organization')} />
            </div>

            {!isEdit && (
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                  Роль *
                </label>
                <select
                  {...register('role', {
                    required: 'Выберите роль',
                  })}
                  disabled={rolesLoading}
                  data-testid="user-role"
                  className="w-full rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/75 px-3 py-2.5 text-sm text-[rgb(var(--color-text))] transition-all duration-300 focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-400/25 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    {rolesLoading ? 'Загрузка ролей...' : 'Выберите роль'}
                  </option>
                  {roles?.map((r) => (
                    <option key={r.id} value={roleOptionValue(r)}>
                      {roleOptionLabel(r)}
                    </option>
                  ))}
                </select>
                {errors.role?.message && (
                  <p className="mt-1.5 text-sm text-danger-400">{errors.role.message}</p>
                )}
              </div>
            )}

            {!isEdit && (
              <>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                    Пароль *
                  </label>
                  <Input
                    type="password"
                    {...register('password', {
                      required: 'Пароль обязателен',
                      minLength: {
                        value: 8,
                        message: 'Минимум 8 символов',
                      },
                    })}
                    error={errors.password?.message}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[rgb(var(--color-text))]">
                    Подтверждение пароля *
                  </label>
                  <Input
                    type="password"
                    {...register('password_confirm', {
                      required: 'Подтвердите пароль',
                      validate: (value) =>
                        value === password || 'Пароли не совпадают',
                    })}
                    error={errors.password_confirm?.message}
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[rgb(var(--color-border))]">
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
            <Button type="submit" disabled={isLoading} data-testid="user-save">
              {isLoading ? 'Сохранение...' : isEdit ? 'Сохранить' : 'Создать'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
