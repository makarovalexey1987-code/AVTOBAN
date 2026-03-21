import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Mail, Phone, Building, Calendar, Clock } from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Badge } from '@/shared/ui';
import { Layout } from '@/shared/ui';
import { RoleAssignmentForm } from '../components';
import { useUser } from '../hooks';

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: user, isLoading } = useUser(id ? parseInt(id) : undefined);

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
      title={`${user.last_name} ${user.first_name}`}
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Пользователи', href: '/users' },
        { label: `${user.last_name} ${user.first_name}` },
      ]}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/users')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад
          </Button>
          <Button onClick={() => navigate(`/users/${id}/edit`)}>
            <Edit className="mr-2 h-4 w-4" />
            Редактировать
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Основная информация</CardTitle>
                  <Badge variant={user.is_active ? 'success' : 'error'}>
                    {user.is_active ? 'Активен' : 'Неактивен'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(var(--color-bg-secondary))]">
                      <Mail className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                    </div>
                    <div>
                      <div className="text-sm text-[rgb(var(--color-text-secondary))]">Email</div>
                      <div className="font-medium text-[rgb(var(--color-text))]">{user.email}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(var(--color-bg-secondary))]">
                      <Phone className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                    </div>
                    <div>
                      <div className="text-sm text-[rgb(var(--color-text-secondary))]">Телефон</div>
                      <div className="font-medium text-[rgb(var(--color-text))]">
                        {user.phone || '-'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(var(--color-bg-secondary))]">
                      <Building className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                    </div>
                    <div>
                      <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Организация
                      </div>
                      <div className="font-medium text-[rgb(var(--color-text))]">
                        {user.organization || '-'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(var(--color-bg-secondary))]">
                      <Building className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                    </div>
                    <div>
                      <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Должность
                      </div>
                      <div className="font-medium text-[rgb(var(--color-text))]">
                        {user.position || '-'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(var(--color-bg-secondary))]">
                      <Calendar className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                    </div>
                    <div>
                      <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Дата регистрации
                      </div>
                      <div className="font-medium text-[rgb(var(--color-text))]">
                        {new Date(user.created_at).toLocaleDateString('ru-RU')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[rgb(var(--color-bg-secondary))]">
                      <Clock className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
                    </div>
                    <div>
                      <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Последний вход
                      </div>
                      <div className="font-medium text-[rgb(var(--color-text))]">
                        {user.last_login
                          ? new Date(user.last_login).toLocaleString('ru-RU')
                          : 'Не входил'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <RoleAssignmentForm user={user} />
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Доступ к объектам</CardTitle>
              </CardHeader>
              <CardContent>
                {user.object_access.length === 0 ? (
                  <p className="text-[rgb(var(--color-text-secondary))]">
                    Нет назначенных объектов
                  </p>
                ) : (
                  <div className="space-y-2">
                    {user.object_access.map((access) => (
                      <div
                        key={access.id}
                        className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-3"
                      >
                        <span className="text-[rgb(var(--color-text))]">
                          {access.object_name}
                        </span>
                        <Badge variant="secondary">{access.access_level}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Статус верификации</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Badge variant={user.is_verified ? 'success' : 'warning'}>
                    {user.is_verified ? 'Подтвержден' : 'Не подтвержден'}
                  </Badge>
                </div>
                {!user.is_verified && (
                  <p className="mt-2 text-sm text-[rgb(var(--color-text-secondary))]">
                    Email пользователя не подтвержден
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
