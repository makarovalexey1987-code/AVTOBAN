import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/ui';
import { Layout } from '@/shared/ui';
import { UserForm } from '../components';
import { useCreateUser } from '../hooks';
import type { CreateUserData, UpdateUserData } from '../types';

export function UserCreatePage() {
  const navigate = useNavigate();
  const createUser = useCreateUser();

  const handleSubmit = async (data: CreateUserData | UpdateUserData) => {
    if (!('password' in data) || !data.password) return;
    const user = await createUser.mutateAsync(data as CreateUserData);
    navigate(`/users/${user.id}`);
  };

  return (
    <Layout
      title="Создание пользователя"
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Пользователи', href: '/users' },
        { label: 'Создание' },
      ]}
    >
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate('/users')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Назад
        </Button>

        <UserForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/users')}
          isLoading={createUser.isPending}
        />
      </div>
    </Layout>
  );
}
