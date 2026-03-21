import { Link } from 'react-router-dom';
import { ChevronRight, MapPin } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, EmptyState } from '@/shared/ui';
import { formatRoadAddress } from '@/shared/lib/roadAddress';
import type { ContractorObject } from '../api';

interface MyObjectsWidgetProps {
  objects?: ContractorObject[];
  isLoading?: boolean;
}

export function MyObjectsWidget({ objects = [], isLoading }: MyObjectsWidgetProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Мои объекты</CardTitle>
        <Link
          to="/defects"
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          Смотреть все
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-lg bg-secondary-100 dark:bg-secondary-800" />
            ))}
          </div>
        ) : objects.length === 0 ? (
          <EmptyState
            icon={<MapPin className="h-8 w-8" />}
            title="Нет объектов"
            description="Объекты появятся после привязки к подрядчику"
          />
        ) : (
          <div className="space-y-3">
            {objects.slice(0, 5).map((obj) => {
              const roadStr = formatRoadAddress(obj.roadAddress);
              return (
                <Link
                  key={obj.id}
                  to={`/defects?object=${obj.id}&process_type=STANDARD`}
                  className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-3 transition-colors hover:bg-[rgb(var(--color-bg-secondary))]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[rgb(var(--color-text))]">
                      {obj.name || obj.code || obj.id}
                    </p>
                    {roadStr ? (
                      <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                        {roadStr}
                      </p>
                    ) : (
                      <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                        {obj.address || obj.code || '-'}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[rgb(var(--color-text-secondary))]" />
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
