import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/shared/ui';
import { useUIStore } from '@/app/store/uiStore';
import { useCreateInspection } from '../hooks';
import { InspectionForm } from '../components';
import type { CreateInspectionData, UpdateInspectionData } from '../types';

export function InspectionCreatePage() {
  const navigate = useNavigate();
  const addToast = useUIStore((state) => state.addToast);
  const createInspection = useCreateInspection();

  const handleSubmit = (data: CreateInspectionData | UpdateInspectionData) => {
    const createData = data as CreateInspectionData;
    if (!createData.object_id || createData.object_id === 0) {
      console.error('InspectionCreatePage: object_id is missing or zero', createData);
      addToast({
        type: 'error',
        title: 'Ошибка валидации',
        message: 'Не выбран объект осмотра',
      });
      return;
    }
    createInspection.mutate(createData, {
      onSuccess: (inspection) => {
        console.log('Inspection created successfully:', inspection);
        const id = inspection?.id ?? (inspection as { data?: { id?: string } })?.data?.id;
        addToast({
          type: 'success',
          title: 'Осмотр создан',
          message: `Осмотр "${createData.title}" успешно создан`,
        });
        if (id != null) {
          navigate(`/inspections/${id}`);
        } else {
          console.error('Created inspection has no id, navigating to list', inspection);
          navigate('/inspections');
        }
      },
      onError: (error) => {
        console.error('Failed to create inspection:', error);
        addToast({
          type: 'error',
          title: 'Ошибка создания осмотра',
          message: error instanceof Error ? error.message : 'Произошла неизвестная ошибка',
        });
      },
    });
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6 flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">
          Создание осмотра
        </h1>
      </div>

      <div className="mx-auto max-w-2xl">
        <InspectionForm
          onSubmit={handleSubmit}
          isLoading={createInspection.isPending}
        />
      </div>
    </div>
  );
}
