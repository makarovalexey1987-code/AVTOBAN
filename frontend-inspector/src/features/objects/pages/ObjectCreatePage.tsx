import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCreateObject } from '../hooks';
import { ObjectForm } from '../components';
import type { CreateObjectDto, UpdateObjectDto } from '../types';

export function ObjectCreatePage() {
  const navigate = useNavigate();
  const createObject = useCreateObject();

  const handleSubmit = (data: CreateObjectDto | UpdateObjectDto) => {
    const dto = data as CreateObjectDto;
    if (!dto.name || !dto.code || dto.object_type_id == null) return;
    createObject.mutate(dto, {
      onSuccess: (object) => {
        const id = object?.id ?? (object as { data?: { id?: number } })?.data?.id;
        if (id != null) {
          navigate(`/objects/${id}`);
        }
      },
    });
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <Link
          to="/objects"
          className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))] mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад к списку
        </Link>
        <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">Создание объекта</h1>
        <p className="text-sm text-[rgb(var(--color-text-secondary))] mt-1">
          Заполните информацию о новом объекте
        </p>
      </div>

      <div className="max-w-3xl">
        <ObjectForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/objects')}
          isSubmitting={createObject.isPending}
        />
      </div>
    </div>
  );
}
