import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { timingLog } from '@/shared/lib/timing';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Badge,
  Button,
  Skeleton,
} from '@/shared/ui';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { formatDate } from '@/shared/lib/formatters';
import { ObjectCard } from './ObjectCard';
import type { InspectionObject, PaginatedResponse } from '../types';

interface ObjectListProps {
  data: PaginatedResponse<InspectionObject> | undefined;
  isLoading: boolean;
  page: number;
  onPageChange: (page: number) => void;
}

export function ObjectList({ data, isLoading, page, onPageChange }: ObjectListProps) {
  const isMobile = useIsMobile();
  const hasLoggedRender = useRef(false);

  useEffect(() => {
    if (!isLoading && !hasLoggedRender.current) {
      hasLoggedRender.current = true;
      const items = Array.isArray(data?.items)
        ? data.items
        : Array.isArray((data as unknown as { results?: InspectionObject[] })?.results)
          ? (data as unknown as { results: InspectionObject[] }).results
          : [];
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          timingLog('ObjectList: отрисовка завершена', {
            itemsCount: items.length,
            hasData: !!data,
          });
        });
      });
    }
  }, [isLoading, data]);

  if (isLoading) {
    return <ObjectListSkeleton isMobile={isMobile} />;
  }

  const items: InspectionObject[] = Array.isArray(data?.items)
    ? data.items
    : Array.isArray((data as unknown as { results?: InspectionObject[] })?.results)
      ? (data as unknown as { results: InspectionObject[] }).results
      : [];
  const total =
    data && 'total' in data
      ? (data as { total: number }).total
      : (data as unknown as { count?: number })?.count ?? 0;
  const totalPages = data && 'total_pages' in data ? (data as { total_pages: number }).total_pages : 1;

  if (!data || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <MapPin className="h-12 w-12 text-[rgb(var(--color-text-secondary))] mb-4" />
        <h3 className="text-lg font-medium text-[rgb(var(--color-text))]">
          Объекты не найдены
        </h3>
        <p className="text-sm text-[rgb(var(--color-text-secondary))] mt-1">
          Попробуйте изменить параметры поиска или фильтры
        </p>
      </div>
    );
  }

  return (
    <div>
      {isMobile ? (
        <div className="space-y-4">
          {items.map((object) => (
            <ObjectCard key={object.id} object={object} />
          ))}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Название</TableHead>
              <TableHead>Код</TableHead>
              <TableHead>Тип</TableHead>
              <TableHead>Адрес</TableHead>
              <TableHead>Гарантия до</TableHead>
              <TableHead>Статус</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((object) => (
              <TableRow key={object.id}>
                <TableCell>
                  <Link
                    to={`/objects/${object.id}`}
                    className="font-medium text-primary-600 hover:text-primary-700 hover:underline"
                  >
                    {object.name}
                  </Link>
                </TableCell>
                <TableCell className="text-[rgb(var(--color-text-secondary))]">
                  {object.code}
                </TableCell>
                <TableCell>
                  <Badge variant="default">{object.object_type?.name ?? '-'}</Badge>
                </TableCell>
                <TableCell className="max-w-xs truncate text-[rgb(var(--color-text-secondary))]">
                  {object.address}
                </TableCell>
                <TableCell>
                  {object.warranty_end_date ? (
                    <WarrantyBadge date={object.warranty_end_date} />
                  ) : (
                    <span className="text-[rgb(var(--color-text-secondary))]">-</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={object.is_active ? 'success' : 'secondary'}>
                    {object.is_active ? 'Активен' : 'Архив'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[rgb(var(--color-text-secondary))]">
            Показано {(page - 1) * 20 + 1}-{Math.min(page * 20, total)} из {total}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-1">Назад</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
            >
              <span className="hidden sm:inline mr-1">Далее</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function WarrantyBadge({ date }: { date: string }) {
  const warrantyDate = new Date(date);
  const now = new Date();
  const daysUntilExpiry = Math.ceil((warrantyDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  let variant: 'success' | 'warning' | 'danger' = 'success';
  if (daysUntilExpiry < 0) {
    variant = 'danger';
  } else if (daysUntilExpiry < 30) {
    variant = 'warning';
  }

  return (
    <div className="flex items-center gap-2">
      <Calendar className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
      <Badge variant={variant}>{formatDate(date)}</Badge>
    </div>
  );
}

function ObjectListSkeleton({ isMobile }: { isMobile: boolean }) {
  if (isMobile) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] p-6"
          >
            <div className="flex gap-2 mb-3">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-5 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/4 mb-4" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Название</TableHead>
          <TableHead>Код</TableHead>
          <TableHead>Тип</TableHead>
          <TableHead>Адрес</TableHead>
          <TableHead>Гарантия до</TableHead>
          <TableHead>Статус</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 10 }).map((_, i) => (
          <TableRow key={i}>
            <TableCell>
              <Skeleton className="h-4 w-32" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-24 rounded-full" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-48" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-28 rounded-full" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-16 rounded-full" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
