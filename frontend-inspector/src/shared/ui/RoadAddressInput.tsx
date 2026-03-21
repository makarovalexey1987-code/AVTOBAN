import { useState, useEffect, useCallback } from 'react';
import { MapPin } from 'lucide-react';
import { Input } from './Input';
import { cn } from '@/shared/lib/cn';

export interface RoadAddressValue {
  road: string;
  km: string;
  plus_m: string;
  direction: string;
}

const ROAD_ADDRESS_REGEX =
  /^(?:(.+?)[,\s]+)?км\s*(\d+)(?:\+(\d+))?(?:[,\s]+(?:направление\s+)?(.+))?$/i;

function parseRoadAddress(value: string): RoadAddressValue {
  if (!value?.trim()) return { road: '', km: '', plus_m: '', direction: '' };
  const match = value.trim().match(ROAD_ADDRESS_REGEX);
  if (match) {
    return {
      road: (match[1] ?? '').trim(),
      km: match[2] ?? '',
      plus_m: match[3] ?? '',
      direction: (match[4] ?? '').trim(),
    };
  }
  return { road: '', km: '', plus_m: '', direction: '' };
}

function formatRoadAddress(v: RoadAddressValue): string {
  const parts: string[] = [];
  if (v.road) parts.push(v.road);
  if (v.km) {
    parts.push(v.plus_m ? `км ${v.km}+${v.plus_m}` : `км ${v.km}`);
  }
  if (v.direction) parts.push(`направление ${v.direction}`);
  return parts.join(', ');
}

function validateKm(value: string): string | undefined {
  if (!value) return undefined;
  const n = Number(value);
  if (Number.isNaN(n) || n < 0 || n > 9999) return 'Километр: 0–9999';
  return undefined;
}

function validatePlusM(value: string): string | undefined {
  if (!value) return undefined;
  const n = Number(value);
  if (Number.isNaN(n) || n < 0 || n > 999) return 'Плюс: 0–999 м';
  return undefined;
}

export interface RoadAddressInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  hint?: string;
  allowFreeText?: boolean;
  id?: string;
  className?: string;
  'data-testid'?: string;
}

export function RoadAddressInput({
  value,
  onChange,
  label = 'Дорожная адресация',
  placeholder = 'М-4, км 123+450, направление Москва',
  hint = 'Дорога, километр, плюс (метры), направление. Например: М-4, км 123+450',
  allowFreeText = true,
  id,
  className,
  'data-testid': dataTestId,
}: RoadAddressInputProps) {
  const [mode, setMode] = useState<'structured' | 'free'>('free');
  const [parsed, setParsed] = useState<RoadAddressValue>(() => parseRoadAddress(value));
  const [freeText, setFreeText] = useState(value);
  const [kmError, setKmError] = useState<string | undefined>();
  const [plusError, setPlusError] = useState<string | undefined>();

  useEffect(() => {
    setParsed(parseRoadAddress(value));
    setFreeText(value);
  }, [value]);

  const emitChange = useCallback(
    (newValue: string) => {
      onChange(newValue);
    },
    [onChange]
  );

  const handleStructuredChange = useCallback(
    (field: keyof RoadAddressValue, fieldValue: string) => {
      const next = { ...parsed, [field]: fieldValue };
      setParsed(next);
      if (field === 'km') setKmError(validateKm(fieldValue));
      if (field === 'plus_m') setPlusError(validatePlusM(fieldValue));
      emitChange(formatRoadAddress(next));
    },
    [parsed, emitChange]
  );

  const handleFreeTextChange = useCallback(
    (text: string) => {
      setFreeText(text);
      emitChange(text);
    },
    [emitChange]
  );

  const switchToStructured = useCallback(() => {
    setMode('structured');
    if (value) {
      const p = parseRoadAddress(value);
      setParsed(p);
    }
  }, [value]);

  const switchToFree = useCallback(() => {
    setMode('free');
    setFreeText(value);
  }, [value]);

  return (
    <div className={cn('space-y-3', className)} data-testid={dataTestId ?? 'road-address-input'}>
      <div className="flex items-center gap-2">
        <MapPin className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" aria-hidden />
        <label
          htmlFor={id}
          className="text-sm font-medium text-[rgb(var(--color-text))]"
        >
          {label}
        </label>
      </div>

      {allowFreeText && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={switchToStructured}
            className={cn(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              mode === 'structured'
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                : 'bg-[rgb(var(--color-bg-secondary))] text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
            )}
          >
            По полям
          </button>
          <button
            type="button"
            onClick={switchToFree}
            className={cn(
              'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              mode === 'free'
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                : 'bg-[rgb(var(--color-bg-secondary))] text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
            )}
          >
            Текст
          </button>
        </div>
      )}

      {mode === 'structured' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Дорога"
            placeholder="М-4, А-101"
            value={parsed.road}
            onChange={(e) => handleStructuredChange('road', e.target.value)}
            hint="Наименование дороги"
          />
          <Input
            label="Километр"
            type="number"
            min={0}
            max={9999}
            placeholder="123"
            value={parsed.km}
            onChange={(e) => handleStructuredChange('km', e.target.value)}
            error={kmError}
          />
          <Input
            label="Плюс, м"
            type="number"
            min={0}
            max={999}
            placeholder="450"
            value={parsed.plus_m}
            onChange={(e) => handleStructuredChange('plus_m', e.target.value)}
            error={plusError}
          />
          <Input
            label="Направление"
            placeholder="Москва"
            value={parsed.direction}
            onChange={(e) => handleStructuredChange('direction', e.target.value)}
          />
        </div>
      ) : (
        <Input
          id={id}
          placeholder={placeholder}
          value={freeText}
          onChange={(e) => handleFreeTextChange(e.target.value)}
          hint={hint}
        />
      )}

      {mode === 'structured' && (parsed.road || parsed.km) && (
        <p className="text-sm text-[rgb(var(--color-text-secondary))]">
          Результат: {formatRoadAddress(parsed)}
        </p>
      )}
    </div>
  );
}
