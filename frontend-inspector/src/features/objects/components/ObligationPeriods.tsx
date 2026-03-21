import { Calendar, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, Badge } from '@/shared/ui';
import { formatDate } from '@/shared/lib/formatters';
import type { InspectionObject, ObjectContractor } from '../types';

interface ObligationPeriodsProps {
  object: InspectionObject;
}

export function ObligationPeriods({ object }: ObligationPeriodsProps) {
  const now = new Date();

  const getWarrantyStatus = (endDate: string | undefined) => {
    if (!endDate) return 'unknown';
    const end = new Date(endDate);
    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return 'expired';
    if (daysLeft < 30) return 'expiring';
    return 'active';
  };

  const objectWarrantyStatus = getWarrantyStatus(object.warranty_end_date);

  const contractorWarranties = object.contractors?.filter(
    (c) => c.warranty_start_date || c.warranty_end_date
  ) || [];

  return (
    <div className="space-y-4">
      <Card>
        <CardContent>
          <h3 className="text-lg font-semibold text-[rgb(var(--color-text))] mb-4">
            Гарантия объекта
          </h3>

          {object.warranty_start_date || object.warranty_end_date ? (
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <WarrantyStatusIcon status={objectWarrantyStatus} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-[rgb(var(--color-text))]">
                    Общая гарантия
                  </span>
                  <WarrantyStatusBadge status={objectWarrantyStatus} />
                </div>
                <div className="text-sm text-[rgb(var(--color-text-secondary))]">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {object.warranty_start_date
                        ? formatDate(object.warranty_start_date)
                        : 'Не указано'}{' '}
                      -{' '}
                      {object.warranty_end_date
                        ? formatDate(object.warranty_end_date)
                        : 'Не указано'}
                    </span>
                  </div>
                  {objectWarrantyStatus === 'expiring' && object.warranty_end_date && (
                    <p className="mt-2 text-warning-600">
                      Осталось{' '}
                      {Math.ceil(
                        (new Date(object.warranty_end_date).getTime() - now.getTime()) /
                          (1000 * 60 * 60 * 24)
                      )}{' '}
                      дней
                    </p>
                  )}
                  {objectWarrantyStatus === 'expired' && (
                    <p className="mt-2 text-danger-600">Гарантия истекла</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-center text-[rgb(var(--color-text-secondary))] py-4">
              Гарантийные сроки не указаны
            </p>
          )}
        </CardContent>
      </Card>

      {contractorWarranties.length > 0 && (
        <Card>
          <CardContent>
            <h3 className="text-lg font-semibold text-[rgb(var(--color-text))] mb-4">
              Гарантии подрядчиков
            </h3>
            <div className="space-y-4">
              {contractorWarranties.map((contractor) => (
                <ContractorWarrantyItem key={contractor.id} contractor={contractor} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface ContractorWarrantyItemProps {
  contractor: ObjectContractor;
}

function ContractorWarrantyItem({ contractor }: ContractorWarrantyItemProps) {
  const now = new Date();

  const getStatus = () => {
    if (!contractor.warranty_end_date) return 'unknown';
    const end = new Date(contractor.warranty_end_date);
    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return 'expired';
    if (daysLeft < 30) return 'expiring';
    return 'active';
  };

  const status = getStatus();

  return (
    <div className="flex items-start gap-4 border-b border-[rgb(var(--color-border))] pb-4 last:border-0 last:pb-0">
      <div className="flex-shrink-0">
        <WarrantyStatusIcon status={status} />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-[rgb(var(--color-text))]">
            {contractor.contractor.name}
          </span>
          <WarrantyStatusBadge status={status} />
        </div>
        <p className="text-sm text-[rgb(var(--color-text-secondary))] mb-1">
          {contractor.work_type}
        </p>
        <div className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))]">
          <Calendar className="h-4 w-4" />
          <span>
            {contractor.warranty_start_date
              ? formatDate(contractor.warranty_start_date)
              : 'Не указано'}{' '}
            -{' '}
            {contractor.warranty_end_date
              ? formatDate(contractor.warranty_end_date)
              : 'Не указано'}
          </span>
        </div>
      </div>
    </div>
  );
}

function WarrantyStatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'active':
      return (
        <div className="rounded-full bg-success-100 p-2 dark:bg-success-900/20">
          <CheckCircle className="h-5 w-5 text-success-600" />
        </div>
      );
    case 'expiring':
      return (
        <div className="rounded-full bg-warning-100 p-2 dark:bg-warning-900/20">
          <Clock className="h-5 w-5 text-warning-600" />
        </div>
      );
    case 'expired':
      return (
        <div className="rounded-full bg-danger-100 p-2 dark:bg-danger-900/20">
          <AlertTriangle className="h-5 w-5 text-danger-600" />
        </div>
      );
    default:
      return (
        <div className="rounded-full bg-secondary-100 p-2 dark:bg-secondary-800">
          <Calendar className="h-5 w-5 text-[rgb(var(--color-text-secondary))]" />
        </div>
      );
  }
}

function WarrantyStatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'active':
      return <Badge variant="success">Активна</Badge>;
    case 'expiring':
      return <Badge variant="warning">Истекает</Badge>;
    case 'expired':
      return <Badge variant="danger">Истекла</Badge>;
    default:
      return <Badge variant="secondary">Не указано</Badge>;
  }
}
