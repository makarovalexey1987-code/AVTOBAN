import { useEffect, useMemo, useState } from 'react';
import { Building2 } from 'lucide-react';
import { Input, Spinner, RoadAddressInput, CompactSelect } from '@/shared/ui';
import { apiClient } from '@/shared/api';
import { useContractors } from '@/features/objects/hooks';
import type { ObjectSummary } from '../../types';

interface DefectFormStep1Props {
  objectId: string | number | undefined;
  location: string;
  contractorId: number | undefined;
  onObjectChange: (objectId: string | number | undefined, objectName?: string) => void;
  onLocationChange: (location: string) => void;
  onContractorChange: (id: number | undefined) => void;
}

export function DefectFormStep1({
  objectId,
  location,
  contractorId,
  onObjectChange,
  onLocationChange,
  onContractorChange,
}: DefectFormStep1Props) {
  const [objects, setObjects] = useState<ObjectSummary[]>([]);
  const { data: contractors } = useContractors();

  const contractorOptions = useMemo(
    () =>
      contractors?.map((c) => ({
        id: c.id,
        name: c.inn ? `${c.name} (ИНН ${c.inn})` : c.name,
      })) ?? [],
    [contractors]
  );
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadObjects() {
      try {
        const response = await apiClient.get<{ results: ObjectSummary[] }>('/objects');
        setObjects(response.results || []);
      } catch (error) {
        console.error('Failed to load objects:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadObjects();
  }, []);

  const filteredObjects = objects.filter(
    (obj) =>
      obj.name.toLowerCase().includes(search.toLowerCase()) ||
      obj.address.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-4 text-lg font-semibold text-[rgb(var(--color-text))]">
          Выберите объект
        </h3>

        <Input
          type="text"
          placeholder="Поиск объекта..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4"
        />

        <div className="max-h-64 space-y-2 overflow-y-auto">
          {filteredObjects.map((obj) => (
            <button
              key={obj.id}
              type="button"
              onClick={() => onObjectChange(obj.id, obj.name)}
              className={`w-full rounded-lg border p-4 text-left transition-colors ${
                objectId === obj.id
                  ? 'border-accent-500 bg-accent-500/10 dark:bg-accent-500/20'
                  : 'border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/30 hover:border-accent-400'
              }`}
            >
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                <div>
                  <p className="font-medium text-[rgb(var(--color-text))]">{obj.name}</p>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                    {obj.address}
                  </p>
                </div>
              </div>
            </button>
          ))}

          {filteredObjects.length === 0 && (
            <p className="py-4 text-center text-[rgb(var(--color-text-secondary))]">
              Объекты не найдены
            </p>
          )}
        </div>
      </div>

      <div>
        <RoadAddressInput
          value={location}
          onChange={onLocationChange}
          label="Местоположение / дорожная адресация"
          placeholder="км 123+450, направление Москва или этаж, секция..."
          hint="Дорога, километр, плюс (метры) или произвольное описание места"
        />
      </div>

      <div>
        <CompactSelect
          label="Подрядчик"
          options={contractorOptions}
          value={contractorId}
          onChange={(value) => onContractorChange(value as number | undefined)}
          placeholder="Не назначен"
        />
      </div>
    </div>
  );
}
