import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, Save } from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Input } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { useNotificationSettings, useUpdateSettings } from '../hooks';
import type { NotificationSettings as NotificationSettingsType } from '../types';

const DIGEST_OPTIONS = [
  { value: 'INSTANT', label: 'Мгновенно' },
  { value: 'DAILY', label: 'Ежедневно' },
  { value: 'WEEKLY', label: 'Еженедельно' },
  { value: 'NONE', label: 'Отключено' },
];

export function NotificationSettings() {
  const { data: settings, isLoading } = useNotificationSettings();
  const updateSettings = useUpdateSettings();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty },
  } = useForm<NotificationSettingsType>({
    defaultValues: {
      email_enabled: true,
      in_app_enabled: true,
      email_digest: 'INSTANT',
      quiet_hours_start: undefined,
      quiet_hours_end: undefined,
    },
  });

  useEffect(() => {
    if (settings) {
      reset(settings);
    }
  }, [settings, reset]);

  const onSubmit = (data: NotificationSettingsType) => {
    updateSettings.mutate(data);
  };

  const emailEnabled = watch('email_enabled');
  const inAppEnabled = watch('in_app_enabled');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Каналы уведомлений</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              {...register('email_enabled')}
              className={cn(
                'h-5 w-5 rounded border-[rgb(var(--color-border))]',
                'text-primary-600 focus:ring-primary-500'
              )}
            />
            <div>
              <span className="text-sm font-medium text-[rgb(var(--color-text))]">
                Email-уведомления
              </span>
              <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                Получать уведомления на электронную почту
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              {...register('in_app_enabled')}
              className={cn(
                'h-5 w-5 rounded border-[rgb(var(--color-border))]',
                'text-primary-600 focus:ring-primary-500'
              )}
            />
            <div>
              <span className="text-sm font-medium text-[rgb(var(--color-text))]">
                Уведомления в приложении
              </span>
              <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                Показывать уведомления в интерфейсе системы
              </p>
            </div>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Дайджест</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-w-sm">
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Частота email-дайджеста
            </label>
            <select
              {...register('email_digest')}
              disabled={!emailEnabled}
              className={cn(
                'w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]',
                'px-3 py-2 text-sm text-[rgb(var(--color-text))]',
                'focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20',
                'disabled:cursor-not-allowed disabled:opacity-50'
              )}
            >
              {DIGEST_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-sm text-[rgb(var(--color-text-secondary))]">
              Объединять несрочные уведомления в один email
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Тихие часы</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-[rgb(var(--color-text-secondary))]">
            В указанный период уведомления будут накапливаться и отправляться после окончания тихих
            часов
          </p>
          <div className="grid max-w-md gap-4 sm:grid-cols-2">
            <Input
              type="time"
              label="Начало"
              {...register('quiet_hours_start')}
              disabled={!emailEnabled && !inAppEnabled}
            />
            <Input
              type="time"
              label="Окончание"
              {...register('quiet_hours_end')}
              disabled={!emailEnabled && !inAppEnabled}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          leftIcon={<Save className="h-4 w-4" />}
          isLoading={updateSettings.isPending}
          disabled={!isDirty}
        >
          Сохранить настройки
        </Button>
      </div>
    </form>
  );
}
