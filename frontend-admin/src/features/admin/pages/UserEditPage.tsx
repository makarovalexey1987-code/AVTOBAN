import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/ui';
import { Layout } from '@/shared/ui';
import { UserForm } from '../components';
import { useUser, useUpdateUser } from '../hooks';
import type { UpdateUserData } from '../types';

export function UserEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: user, isLoading } = useUser(id ? parseInt(id) : undefined);
  const updateUser = useUpdateUser();

  const handleSubmit = async (data: UpdateUserData) => {
    if (!id) return;
    await updateUser.mutateAsync({ id: parseInt(id), data });
    navigate(`/users/${id}`);
  };

  if (isLoading) {
    return (
      <Layout title="Загрузка...">
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(var(--color-primary))] border-t-transparent" />
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout title="Пользователь не найден">
        <div className="text-center py-12">
          <p className="text-[rgb(var(--color-text-secondary))]">
            Пользователь не найден
          </p>
          <Button variant="outline" onClick={() => navigate('/users')} className="mt-4">
            Вернуться к списку
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title={`Редактирование: ${user.last_name} ${user.first_name}`}
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Пользователи', href: '/users' },
        { label: `${user.last_name} ${user.first_name}`, href: `/users/${id}` },
        { label: 'Редактирование' },
      ]}
    >
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate(`/users/${id}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Назад
        </Button>

        <UserForm
          user={user}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/users/${id}`)}
          isLoading={updateUser.isPending}
        />
      </div>
    </Layout>
  );
}
