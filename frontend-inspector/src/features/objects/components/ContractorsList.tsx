import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Building2, Phone, Mail, User } from 'lucide-react';
import { Card, CardContent, Button, Input, Modal, Badge, Spinner } from '@/shared/ui';
import { formatDate } from '@/shared/lib/formatters';
import {
  useObjectContractors,
  useAddObjectContractor,
  useRemoveObjectContractor,
  useContractors,
} from '../hooks';
import { useDebounce } from '@/shared/hooks';
import type { ObjectContractor, AddContractorDto } from '../types';

const addContractorSchema = z.object({
  contractor_id: z.number({ required_error: 'Выберите подрядчика' }),
  work_type: z.string().min(1, 'Укажите вид работ'),
  road_zone: z.string().optional(),
  contract_number: z.string().optional(),
  warranty_start_date: z.string().optional(),
  warranty_end_date: z.string().optional(),
});

type AddContractorFormData = z.infer<typeof addContractorSchema>;
const WORK_TYPE_OPTIONS = [
  'Строительство дороги',
  'Ремонт покрытия',
  'Ямочный ремонт',
  'Разметка',
  'Благоустройство',
  'Освещение',
];

interface ContractorsListProps {
  objectId: number;
  readonly?: boolean;
}

export function ContractorsList({ objectId, readonly }: ContractorsListProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contractorSearch, setContractorSearch] = useState('');
  const debouncedSearch = useDebounce(contractorSearch, 300);

  const { data: contractors, isLoading } = useObjectContractors(objectId);
  const { data: availableContractors } = useContractors(debouncedSearch);
  const addContractor = useAddObjectContractor();
  const removeContractor = useRemoveObjectContractor();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<AddContractorFormData>({
    resolver: zodResolver(addContractorSchema),
  });

  const selectedContractorId = watch('contractor_id');
  const workTypeOptions = Array.from(
    new Set([...(contractors?.map((item) => item.work_type) ?? []), ...WORK_TYPE_OPTIONS])
  );

  const handleAddContractor = (data: AddContractorFormData) => {
    const submitData: AddContractorDto = {
      ...data,
      road_zone: data.road_zone?.trim() || undefined,
      contract_number: data.contract_number || undefined,
      warranty_start_date: data.warranty_start_date || undefined,
      warranty_end_date: data.warranty_end_date || undefined,
    };

    addContractor.mutate(
      { objectId, data: submitData },
      {
        onSuccess: () => {
          setIsModalOpen(false);
          reset();
          setContractorSearch('');
        },
      }
    );
  };

  const handleRemoveContractor = (contractorId: number) => {
    if (confirm('Удалить подрядчика из объекта?')) {
      removeContractor.mutate({ objectId, contractorId });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!readonly && (
        <div className="flex justify-end">
          <Button onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
            Добавить подрядчика
          </Button>
        </div>
      )}

      {!contractors || contractors.length === 0 ? (
        <Card>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Building2 className="h-12 w-12 text-[rgb(var(--color-text-secondary))] mb-4" />
              <p className="text-[rgb(var(--color-text-secondary))]">
                Подрядчики не назначены
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {contractors.map((item) => (
            <ContractorCard
              key={item.id}
              item={item}
              onRemove={readonly ? undefined : () => handleRemoveContractor(item.contractor.id)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          reset();
          setContractorSearch('');
        }}
        title="Добавить подрядчика"
        size="lg"
      >
        <form onSubmit={handleSubmit(handleAddContractor)} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Подрядчик
            </label>
            <Input
              placeholder="Поиск подрядчика..."
              value={contractorSearch}
              onChange={(e) => setContractorSearch(e.target.value)}
            />
            {availableContractors && availableContractors.length > 0 && (
              <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-[rgb(var(--color-border))]">
                {availableContractors.map((contractor) => (
                  <button
                    key={contractor.id}
                    type="button"
                    onClick={() => {
                      setValue('contractor_id', contractor.id, { shouldValidate: true });
                      setContractorSearch(contractor.name);
                    }}
                    className={`w-full px-3 py-2 text-left text-sm hover:bg-[rgb(var(--color-bg-secondary))] ${
                      selectedContractorId === contractor.id
                        ? 'bg-primary-50 dark:bg-primary-900/20'
                        : ''
                    }`}
                  >
                    <div className="font-medium">{contractor.name}</div>
                    <div className="text-[rgb(var(--color-text-secondary))]">
                      ИНН: {contractor.inn}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {availableContractors && availableContractors.length === 0 && contractorSearch.trim().length > 0 && (
              <p className="mt-1.5 text-sm text-[rgb(var(--color-text-secondary))]">Ничего не найдено</p>
            )}
            {errors.contractor_id && (
              <p className="mt-1.5 text-sm text-danger-600">{errors.contractor_id.message}</p>
            )}
          </div>

          <Input
            label="Вид работ"
            list="work-type-options"
            {...register('work_type')}
            error={errors.work_type?.message}
            placeholder="Например: Строительные работы"
          />
          <datalist id="work-type-options">
            {workTypeOptions.map((workType) => (
              <option key={workType} value={workType} />
            ))}
          </datalist>

          <Input
            label="Дорожная зона"
            {...register('road_zone')}
            error={errors.road_zone?.message}
            placeholder="Например: км 25-40, правая полоса"
          />

          <Input
            label="Номер договора"
            {...register('contract_number')}
            error={errors.contract_number?.message}
            placeholder="Введите номер договора"
          />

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

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false);
                reset();
                setContractorSearch('');
              }}
            >
              Отмена
            </Button>
            <Button type="submit" isLoading={addContractor.isPending}>
              Добавить
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

interface ContractorCardProps {
  item: ObjectContractor;
  onRemove?: () => void;
}

function ContractorCard({ item, onRemove }: ContractorCardProps) {
  const { contractor } = item;

  return (
    <Card>
      <CardContent>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-semibold text-[rgb(var(--color-text))]">{contractor.name}</h4>
              <Badge variant="default">{item.work_type}</Badge>
            </div>

            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <div className="flex items-center gap-2 text-[rgb(var(--color-text-secondary))]">
                <Building2 className="h-4 w-4 shrink-0" />
                <span>ИНН: {contractor.inn}</span>
              </div>

              {contractor.contact_person && (
                <div className="flex items-center gap-2 text-[rgb(var(--color-text-secondary))]">
                  <User className="h-4 w-4 shrink-0" />
                  <span>{contractor.contact_person}</span>
                </div>
              )}

              {contractor.contact_phone && (
                <div className="flex items-center gap-2 text-[rgb(var(--color-text-secondary))]">
                  <Phone className="h-4 w-4 shrink-0" />
                  <a href={`tel:${contractor.contact_phone}`} className="hover:text-primary-600">
                    {contractor.contact_phone}
                  </a>
                </div>
              )}

              {contractor.contact_email && (
                <div className="flex items-center gap-2 text-[rgb(var(--color-text-secondary))]">
                  <Mail className="h-4 w-4 shrink-0" />
                  <a href={`mailto:${contractor.contact_email}`} className="hover:text-primary-600">
                    {contractor.contact_email}
                  </a>
                </div>
              )}
            </div>

            {item.contract_number && (
              <p className="mt-2 text-sm text-[rgb(var(--color-text-secondary))]">
                Договор: {item.contract_number}
              </p>
            )}

            {item.road_zone && (
              <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
                Зона ответственности: {item.road_zone}
              </p>
            )}

            {(item.warranty_start_date || item.warranty_end_date) && (
              <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
                Гарантия:{' '}
                {item.warranty_start_date ? formatDate(item.warranty_start_date) : '...'} -{' '}
                {item.warranty_end_date ? formatDate(item.warranty_end_date) : '...'}
              </p>
            )}
          </div>

          {onRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="text-danger-600 hover:text-danger-700 hover:bg-danger-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
