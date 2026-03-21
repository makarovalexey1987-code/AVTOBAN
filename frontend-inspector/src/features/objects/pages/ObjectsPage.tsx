import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button } from '@/shared/ui';
import { timingStart } from '@/shared/lib/timing';
import { useObjects } from '../hooks';
import { ObjectList, ObjectFilters } from '../components';
import type { ObjectFilters as Filters } from '../types';

export function ObjectsPage() {
  const [filters, setFilters] = useState<Filters>({});
  const [page, setPage] = useState(1);

  useEffect(() => {
    timingStart('ObjectsPage: переход на экран Объекты');
  }, []);

  const { data, isLoading } = useObjects(filters, page);

  const handleFiltersChange = useCallback((newFilters: Filters) => {
    setFilters(newFilters);
    setPage(1);
  }, []);

  return (
    <div className="py-2">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">Объекты</h1>
          <p className="text-sm text-[rgb(var(--color-text-secondary))] mt-1">
            Управление объектами инспекции
          </p>
        </div>
        <Link to="/objects/new" className="w-full sm:w-auto">
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            data-testid="object-create-btn"
            className="w-full justify-center sm:w-auto"
          >
            Создать объект
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <ObjectFilters filters={filters} onFiltersChange={handleFiltersChange} />
      </div>

      <ObjectList data={data} isLoading={isLoading} page={page} onPageChange={setPage} />
    </div>
  );
}
