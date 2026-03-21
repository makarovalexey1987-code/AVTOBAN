import { Card, CardContent } from '@/shared/ui';

const PASSPORT_FIELD_LABELS: Record<string, string> = {
  lanes: 'Количество полос',
  length_km: 'Протяжённость, км',
  roadway_width: 'Ширина проезжей части',
  year_commissioned: 'Год ввода в эксплуатацию',
};

interface ObjectPassportProps {
  data: Record<string, unknown> | undefined;
}

export function ObjectPassport({ data }: ObjectPassportProps) {
  if (!data || Object.keys(data).length === 0) {
    return (
      <Card>
        <CardContent>
          <p className="text-center text-[rgb(var(--color-text-secondary))] py-8">
            Паспортные данные не заполнены
          </p>
        </CardContent>
      </Card>
    );
  }

  const renderValue = (value: unknown): string => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  const getLabel = (key: string): string => {
    return PASSPORT_FIELD_LABELS[key] ?? key
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  return (
    <Card>
      <CardContent>
        <h3 className="text-lg font-semibold text-[rgb(var(--color-text))] mb-4">
          Паспортные данные
        </h3>
        <dl className="grid gap-4 sm:grid-cols-2">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="border-b border-[rgb(var(--color-border))] pb-3 last:border-0">
              <dt className="text-sm text-[rgb(var(--color-text-secondary))]">{getLabel(key)}</dt>
              <dd className="mt-1 text-sm font-medium text-[rgb(var(--color-text))]">
                {renderValue(value)}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
