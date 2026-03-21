import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button, Spinner } from '@/shared/ui';
import { useUIStore } from '@/app/store/uiStore';
import { useInspection, useUpdateInspection } from '../hooks';
import { InspectionForm } from '../components';
import type { UpdateInspectionData } from '../types';

export function InspectionEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addToast = useUIStore((state) => state.addToast);

  const inspectionId = id?.trim() || undefined;
  const { data: inspection, isLoading, isError } = useInspection(inspectionId);
  const updateInspection = useUpdateInspection();

  const handleSubmit = (data: UpdateInspectionData) => {
    if (!inspection) return;
    updateInspection.mutate(
      { id: inspection.id, data },
      {
        onSuccess: () => {
          addToast({
            type: 'success',
            title: 'Осмотр обновлён',
            message: `Осмотр "${data.title ?? inspection.title}" успешно обновлён`,
          });
          navigate(`/inspections/${inspection.id}`);
        },
        onError: (error) => {
          addToast({
            type: 'error',
            title: 'Ошибка сохранения',
            message: error instanceof Error ? error.message : 'Произошла неизвестная ошибка',
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !inspection) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-xl border border-danger-200 bg-danger-50 p-4 text-danger-700 dark:border-danger-800 dark:bg-danger-900/20 dark:text-danger-400">
          Осмотр не найден
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6 flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">
          Редактирование осмотра {inspection.code}
        </h1>
      </div>

      <div className="mx-auto max-w-2xl">
        <InspectionForm
          inspection={inspection}
          onSubmit={handleSubmit}
          isLoading={updateInspection.isPending}
        />
      </div>
    </div>
  );
}
