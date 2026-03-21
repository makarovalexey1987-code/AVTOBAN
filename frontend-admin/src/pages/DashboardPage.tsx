import { useAuthContext } from '@/app/providers';
import { Breadcrumbs } from '@/shared/ui';

export function DashboardPage() {
  const { user } = useAuthContext();

  return (
    <div className="p-6">
      <Breadcrumbs />
      <h1 className="text-2xl font-semibold text-[rgb(var(--color-text))]">
        Панель администратора
      </h1>
      <p className="mt-2 text-[rgb(var(--color-text-secondary))]">
        Добро пожаловать, {user?.fullName || user?.email}
      </p>
    </div>
  );
}
