import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, X } from 'lucide-react';
import { Button, Input, Card, CardContent } from '@/shared/ui';
import { Layout } from '@/shared/ui';
import { UsersTable } from '../components';
import { useUsers, useRoles } from '../hooks';
import type { UserFilters } from '../types';

export function UsersPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<UserFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [sortField, setSortField] = useState<string>('last_name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const { data, isLoading } = useUsers(filters, page);
  const { data: roles } = useRoles();

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleFilterChange = (key: keyof UserFilters, value: string | boolean | undefined) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({});
    setPage(1);
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== undefined && v !== '');

  return (
    <Layout
      title="Пользователи"
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Пользователи' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
              <Input
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Поиск..."
                className="pl-10 w-64"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Фильтры
            </Button>
            {hasActiveFilters && (
              <Button variant="ghost" onClick={clearFilters}>
                <X className="mr-2 h-4 w-4" />
                Сбросить
              </Button>
            )}
          </div>
          <Button onClick={() => navigate('/users/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Добавить пользователя
          </Button>
        </div>

        {showFilters && (
          <Card>
            <CardContent className="grid gap-4 pt-6 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm text-[rgb(var(--color-text-secondary))]">
                  Роль
                </label>
                <select
                  value={filters.role || ''}
                  onChange={(e) => handleFilterChange('role', e.target.value || undefined)}
                  className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm"
                >
                  <option value="">Все роли</option>
                  {roles?.map((role) => (
                    <option key={role.id} value={role.code || role.name}>
                      {role.display_name ?? role.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-[rgb(var(--color-text-secondary))]">
                  Статус
                </label>
                <select
                  value={filters.is_active === undefined ? '' : String(filters.is_active)}
                  onChange={(e) =>
                    handleFilterChange(
                      'is_active',
                      e.target.value === '' ? undefined : e.target.value === 'true'
                    )
                  }
                  className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm"
                >
                  <option value="">Все</option>
                  <option value="true">Активные</option>
                  <option value="false">Неактивные</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-[rgb(var(--color-text-secondary))]">
                  Организация
                </label>
                <Input
                  value={filters.organization || ''}
                  onChange={(e) => handleFilterChange('organization', e.target.value || undefined)}
                  placeholder="Название организации"
                />
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="pt-6">
            <UsersTable
              users={data?.results || []}
              isLoading={isLoading}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
            />

            {data && data.count > 20 && (
              <div className="mt-4 flex items-center justify-between border-t border-[rgb(var(--color-border))] pt-4">
                <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                  Показано {data.results.length} из {data.count}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Назад
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!data.next}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Далее
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
