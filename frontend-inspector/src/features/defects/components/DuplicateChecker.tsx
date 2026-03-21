import { AlertTriangle } from 'lucide-react';
import { Card } from '@/shared/ui';
import { useCheckDuplicates } from '../hooks';
import { DefectStatusBadge } from './DefectStatusBadge';

interface DuplicateCheckerProps {
  objectId: string | number | undefined;
  categoryId: string | undefined;
  location?: string;
}

export function DuplicateChecker({ objectId, categoryId, location }: DuplicateCheckerProps) {
  const { data, isLoading } = useCheckDuplicates(objectId, categoryId, location);

  if (isLoading || !data || !data.is_duplicate) {
    return null;
  }

  return (
    <Card className="border-warning-200 bg-warning-50 dark:border-warning-800 dark:bg-warning-900/20">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 flex-shrink-0 text-warning-600" />
        <div className="flex-1">
          <h4 className="font-medium text-warning-800 dark:text-warning-200">
            Возможные дубликаты
          </h4>
          <p className="mt-1 text-sm text-warning-700 dark:text-warning-300">
            Найдены похожие дефекты. Убедитесь, что вы не создаете дубликат.
          </p>

          <div className="mt-3 space-y-2">
            {data.similar_defects.map((defect) => (
              <a
                key={defect.id}
                href={`/defects/${defect.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border border-warning-200 bg-white p-3 transition-colors hover:bg-warning-50 dark:border-warning-600 dark:bg-secondary-800/60 dark:hover:bg-warning-900/30"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-secondary-800 dark:text-warning-100">
                    {defect.code}
                  </span>
                  <DefectStatusBadge
                    status={{
                      name: defect.status?.name ?? defect.status_name ?? '—',
                      color: defect.status?.color ?? defect.status_color ?? '#6b7280',
                    }}
                  />
                </div>
                <p className="mt-1 text-sm text-secondary-800 dark:text-secondary-100">{defect.title}</p>
                {defect.location && (
                  <p className="mt-1 text-xs text-secondary-500 dark:text-secondary-300">
                    {defect.location}
                  </p>
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
