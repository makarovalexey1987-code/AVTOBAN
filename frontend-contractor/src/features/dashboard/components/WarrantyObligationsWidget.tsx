import { Link } from 'react-router-dom';
import { ChevronRight, Shield } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, EmptyState } from '@/shared/ui';
import { formatRoadAddress } from '@/shared/lib/roadAddress';
import { formatDate } from '@/shared/lib/formatters';
import type { ContractorObject } from '../api';

interface WarrantyObligationsWidgetProps {
  objects?: ContractorObject[];
  isLoading?: boolean;
}

export function WarrantyObligationsWidget({ objects = [], isLoading }: WarrantyObligationsWidgetProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Гарантийные обязательства</CardTitle>
        <Link
          to="/defects?process_type=WARRANTY"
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
            icon={<Shield className="h-8 w-8" />}
            title="Нет гарантийных обязательств"
            description="Объекты с действующей гарантией появятся здесь"
          />
        ) : (
          <div className="space-y-3">
            {objects.slice(0, 5).map((obj) => {
              const roadStr = formatRoadAddress(obj.roadAddress);
              const endDate = obj.warrantyEndDate ? formatDate(obj.warrantyEndDate) : '-';
              return (
                <Link
                  key={obj.id}
                  to={`/defects?object=${obj.id}&process_type=WARRANTY`}
                  className="flex items-center justify-between rounded-lg border border-[rgb(var(--color-border))] p-3 transition-colors hover:bg-[rgb(var(--color-bg-secondary))]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[rgb(var(--color-text))]">
                      {obj.name || obj.code || obj.id}
                    </p>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      {roadStr || obj.address || '-'} {endDate !== '-' ? `до ${endDate}` : ''}
                    </p>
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
