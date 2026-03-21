import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Card, CardContent, RoadAddressInput } from '@/shared/ui';
import { useObjectTypes } from '../hooks';
import type { InspectionObject, CreateObjectDto, UpdateObjectDto } from '../types';

const objectSchema = z.object({
  name: z.string().min(1, 'Название обязательно').max(255, 'Максимум 255 символов'),
  code: z.string().min(1, 'Код обязательно').max(50, 'Максимум 50 символов'),
  object_type_id: z.number({ required_error: 'Выберите тип объекта' }),
  address: z.string().min(1, 'Адрес обязателен').max(500, 'Максимум 500 символов'),
  description: z.string().max(2000, 'Максимум 2000 символов').optional(),
  warranty_start_date: z.string().optional(),
  warranty_end_date: z.string().optional(),
});

type ObjectFormData = z.infer<typeof objectSchema>;

interface ObjectFormProps {
  object?: InspectionObject;
  onSubmit: (data: CreateObjectDto | UpdateObjectDto) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function ObjectForm({ object, onSubmit, onCancel, isSubmitting }: ObjectFormProps) {
  const { data: objectTypes, isLoading: isLoadingTypes } = useObjectTypes();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ObjectFormData>({
    resolver: zodResolver(objectSchema),
    defaultValues: {
      name: object?.name || '',
      code: object?.code || '',
      object_type_id: object?.object_type.id,
      address: object?.address || '',
      description: object?.description || '',
      warranty_start_date: object?.warranty_start_date || '',
      warranty_end_date: object?.warranty_end_date || '',
    },
  });

  const selectedTypeId = watch('object_type_id');

  const handleFormSubmit = (data: ObjectFormData) => {
    const submitData: CreateObjectDto | UpdateObjectDto = {
      ...data,
      description: data.description || undefined,
      warranty_start_date: data.warranty_start_date || undefined,
      warranty_end_date: data.warranty_end_date || undefined,
    };
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6" data-testid="object-form">
      <Card>
        <CardContent>
          <h3 className="text-lg font-semibold text-[rgb(var(--color-text))] mb-4">
            Основная информация
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Название"
              {...register('name')}
              error={errors.name?.message}
              placeholder="Введите название объекта"
            />
            <Input
              label="Код"
              {...register('code')}
              error={errors.code?.message}
              placeholder="Введите код объекта"
            />
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Тип объекта
              </label>
              <select
                value={selectedTypeId || ''}
                onChange={(e) => setValue('object_type_id', Number(e.target.value))}
                disabled={isLoadingTypes}
                className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Выберите тип</option>
                {objectTypes?.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
              {errors.object_type_id && (
                <p className="mt-1.5 text-sm text-danger-600">{errors.object_type_id.message}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <RoadAddressInput
                value={watch('address')}
                onChange={(v) => setValue('address', v, { shouldValidate: true })}
                label="Адрес / дорожная адресация"
                placeholder="М-4, км 123+450 или полный адрес"
                hint="Дорога, километр, плюс (метры) или произвольный адрес"
              />
              {errors.address?.message && (
                <p className="mt-1.5 text-sm text-danger-600">{errors.address.message}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Описание
              </label>
              <textarea
                {...register('description')}
                rows={4}
                placeholder="Введите описание объекта"
                className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm placeholder:text-[rgb(var(--color-text-secondary))] focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              {errors.description && (
                <p className="mt-1.5 text-sm text-danger-600">{errors.description.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h3 className="text-lg font-semibold text-[rgb(var(--color-text))] mb-4">
            Гарантийные сроки
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              type="date"
              label="Начало гарантии"
              {...register('warranty_start_date')}
              error={errors.warranty_start_date?.message}
            />
            <Input
              type="date"
              label="Окончание гарантии"
              {...register('warranty_end_date')}
              error={errors.warranty_end_date?.message}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Отмена
        </Button>
        <Button type="submit" isLoading={isSubmitting} data-testid="object-save">
          {object ? 'Сохранить изменения' : 'Создать объект'}
        </Button>
      </div>
    </form>
  );
}
