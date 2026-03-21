import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '@/shared/ui';
import { useObjects } from '@/features/objects/hooks';
import type { CreateInspectionData, UpdateInspectionData, Inspection, RoadAddress } from '../types';

const ROAD_ADDRESS_REGEX =
  /^(?:(.+?)[,\s]+)?км\s*(\d+(?:[.,]\d+)?)(?:\+(\d+))?(?:[,\s]+(?:направление\s+)?(.+))?$/i;

function buildRoadAddress(location: string, objectName: string): RoadAddress {
  const normalized = location.trim();
  const match = normalized.match(ROAD_ADDRESS_REGEX);

  if (match) {
    const roadName = (match[1] ?? '').trim() || objectName.trim() || 'Без уточнения';
    const kmRaw = (match[2] ?? '0').replace(',', '.');
    const km = Number.parseFloat(kmRaw);
    const picketRaw = (match[3] ?? '').trim();
    const direction = (match[4] ?? '').trim();

    return {
      road_name: roadName,
      km: Number.isFinite(km) ? km : 0,
      ...(picketRaw ? { picket: Number.parseInt(picketRaw, 10) } : {}),
      ...(direction ? { direction } : {}),
    };
  }

  return {
    road_name: normalized || objectName.trim() || 'Без уточнения',
    km: 0,
    ...(normalized ? { direction: normalized } : {}),
  };
}

interface InspectionFormProps {
  inspection?: Inspection;
  onSubmit: (data: CreateInspectionData | UpdateInspectionData) => void;
  isLoading?: boolean;
}

export function InspectionForm({ inspection, onSubmit, isLoading }: InspectionFormProps) {
  const navigate = useNavigate();
  const isEdit = !!inspection;

  const [formData, setFormData] = useState({
    object_id: inspection?.object.id || 0,
    inspection_type: inspection?.inspection_type || 'PLANNED',
    title: inspection?.title || '',
    description: inspection?.description || '',
    planned_date: inspection?.planned_date?.split('T')[0] || '',
    planned_time: inspection?.planned_time || '',
    location: inspection?.location || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: objectsData } = useObjects({}, 1, 200);
  const objects = objectsData?.items ?? [];

  const selectedObject = useMemo(
    () => objects.find((obj) => obj.id === formData.object_id),
    [objects, formData.object_id]
  );

  const handleChange = useCallback(
    (field: string, value: string | number) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    },
    [errors]
  );

  const validate = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!isEdit && !formData.object_id) {
      newErrors.object_id = 'Выберите объект';
    }
    if (!formData.title.trim()) {
      newErrors.title = 'Введите название';
    }
    if (!formData.planned_date) {
      newErrors.planned_date = 'Выберите дату';
    }
    if (!isEdit && !formData.location.trim()) {
      newErrors.location = 'Укажите место проведения';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, isEdit]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      console.log('InspectionForm: handleSubmit called, formData:', formData);
      if (!validate()) {
        console.log('InspectionForm: validation failed, errors:', errors);
        return;
      }
      console.log('InspectionForm: validation passed, calling onSubmit');

      if (isEdit) {
        const updateData: UpdateInspectionData = {
          inspection_type: formData.inspection_type as UpdateInspectionData['inspection_type'],
          title: formData.title,
          description: formData.description || undefined,
          planned_date: formData.planned_date,
          planned_time: formData.planned_time || undefined,
          location: formData.location || undefined,
        };
        onSubmit(updateData);
      } else {
        const objectName = selectedObject?.name || '';
        const roadAddress = buildRoadAddress(formData.location, objectName);
        
        const createData: CreateInspectionData = {
          object_id: formData.object_id,
          inspection_type: formData.inspection_type as CreateInspectionData['inspection_type'],
          title: formData.title,
          description: formData.description || undefined,
          planned_date: formData.planned_date,
          planned_time: formData.planned_time || undefined,
          location: formData.location || undefined,
          road_address: roadAddress,
        };
        console.log('InspectionForm: sending createData:', JSON.stringify(createData, null, 2));
        onSubmit(createData);
      }
    },
    [formData, isEdit, onSubmit, validate, selectedObject]
  );

  return (
    <form onSubmit={handleSubmit}>
      <Card className="space-y-6">
        {!isEdit && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Объект *
            </label>
            <select
              className={`w-full rounded-lg border px-3 py-2 text-sm ${
                errors.object_id
                  ? 'border-danger-500'
                  : 'border-[rgb(var(--color-border))]'
              } bg-[rgb(var(--color-bg))] text-[rgb(var(--color-text))]`}
              value={formData.object_id || ''}
              onChange={(e) =>
                handleChange('object_id', e.target.value ? Number(e.target.value) : 0)
              }
            >
              <option value="">Выберите объект</option>
              {objects.map((obj) => (
                <option key={obj.id} value={obj.id}>
                  {obj.name?.trim() || obj.code || `Объект #${obj.id}`}
                </option>
              ))}
            </select>
            {errors.object_id && (
              <p className="mt-1 text-sm text-danger-600">{errors.object_id}</p>
            )}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Тип осмотра
          </label>
          <select
            className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
            value={formData.inspection_type}
            onChange={(e) => handleChange('inspection_type', e.target.value)}
          >
            <option value="PLANNED">Плановый</option>
            <option value="WARRANTY">Гарантийный</option>
            <option value="CONTROL">Контрольный</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Название *
          </label>
          <Input
            type="text"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Введите название осмотра"
            className={errors.title ? 'border-danger-500' : ''}
          />
          {errors.title && <p className="mt-1 text-sm text-danger-600">{errors.title}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Описание
          </label>
          <textarea
            className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
            rows={4}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Описание осмотра"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Дата *
            </label>
            <Input
              type="date"
              value={formData.planned_date}
              onChange={(e) => handleChange('planned_date', e.target.value)}
              className={errors.planned_date ? 'border-danger-500' : ''}
            />
            {errors.planned_date && (
              <p className="mt-1 text-sm text-danger-600">{errors.planned_date}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Время
            </label>
            <Input
              type="time"
              value={formData.planned_time}
              onChange={(e) => handleChange('planned_time', e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
            Место проведения *
          </label>
          <Input
            type="text"
            value={formData.location}
            onChange={(e) => handleChange('location', e.target.value)}
            placeholder="Например: км 27+500 или М-2, км 27+500"
            className={errors.location ? 'border-danger-500' : ''}
          />
          {errors.location && (
            <p className="mt-1 text-sm text-danger-600">{errors.location}</p>
          )}
          <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">
            Формат: км [число]+[пикет], например: км 27+500
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-[rgb(var(--color-border))] pt-4">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Отмена
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Сохранение...' : isEdit ? 'Сохранить' : 'Создать'}
          </Button>
        </div>
      </Card>
    </form>
  );
}
