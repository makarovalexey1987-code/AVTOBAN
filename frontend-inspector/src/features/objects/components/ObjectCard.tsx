import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, User, Building2, ChevronRight, Plus } from 'lucide-react';
import { Card, Badge } from '@/shared/ui';
import { formatDate } from '@/shared/lib/formatters';
import type { InspectionObject } from '../types';

interface ObjectCardProps {
  object: InspectionObject;
}

export function ObjectCard({ object }: ObjectCardProps) {
  const navigate = useNavigate();
  const isWarrantyExpiring = object.warranty_end_date
    ? new Date(object.warranty_end_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    : false;

  const isWarrantyExpired = object.warranty_end_date
    ? new Date(object.warranty_end_date) < new Date()
    : false;
  const isInWarranty =
    object.warranty_end_date && new Date(object.warranty_end_date) >= new Date();

  return (
    <Link to={`/objects/${object.id}`}>
      <Card className="transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant={object.is_active ? 'success' : 'secondary'}>
                {object.is_active ? 'Активен' : 'Архив'}
              </Badge>
              <Badge variant="default">{object.object_type?.name ?? '-'}</Badge>
              {isInWarranty && (
                <Badge variant="success" className="bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                  Гарантийный
                </Badge>
              )}
              {isWarrantyExpiring && !isWarrantyExpired && (
                <Badge variant="default" className="bg-warning-100 text-warning-700 dark:bg-warning-900 dark:text-warning-300">
                  Срочно
                </Badge>
              )}
              {isWarrantyExpired && (
                <Badge variant="default" className="bg-danger-100 text-danger-700 dark:bg-danger-900 dark:text-danger-300">
                  Гарантия истекла
                </Badge>
              )}
            </div>
            <h3 className="text-base font-semibold text-[rgb(var(--color-text))] truncate">
              {object.name}
            </h3>
            <p className="text-sm text-[rgb(var(--color-text-secondary))] mb-3">
              {object.code}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate(`/defects/new?object=${object.id}`);
              }}
              className="rounded-lg p-1.5 text-[rgb(var(--color-text-secondary))] hover:bg-primary-100 hover:text-primary-600 dark:hover:bg-primary-900/30"
              title="Создать дефект"
              aria-label="Создать дефект"
            >
              <Plus className="h-4 w-4" />
            </button>
            <ChevronRight className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-[rgb(var(--color-text-secondary))]">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">{object.address}</span>
          </div>

          {object.responsible_user && (
            <div className="flex items-center gap-2 text-[rgb(var(--color-text-secondary))]">
              <User className="h-4 w-4 shrink-0" />
              <span className="truncate">{object.responsible_user.fullName}</span>
            </div>
          )}

          {object.contractors && object.contractors.length > 0 && (
            <div className="flex items-center gap-2 text-[rgb(var(--color-text-secondary))]">
              <Building2 className="h-4 w-4 shrink-0" />
              <span>
                {object.contractors.length}{' '}
                {object.contractors.length === 1 ? 'подрядчик' : 'подрядчиков'}
              </span>
            </div>
          )}

          {object.warranty_end_date && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0" />
              <span
                className={
                  isWarrantyExpired
                    ? 'text-danger-600'
                    : isWarrantyExpiring
                      ? 'text-warning-600'
                      : 'text-[rgb(var(--color-text-secondary))]'
                }
              >
                Гарантия до {formatDate(object.warranty_end_date)}
              </span>
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
