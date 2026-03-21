import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button, Spinner } from '@/shared/ui';
import { useObject, useUpdateObject } from '../hooks';
import { ObjectForm } from '../components';
import type { UpdateObjectDto } from '../types';

export function ObjectEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const objectId = id ? Number(id) : undefined;
  const { data: object, isLoading, error } = useObject(objectId);
  const updateObject = useUpdateObject();

  const handleSubmit = (data: UpdateObjectDto) => {
    if (!objectId) return;
    updateObject.mutate(
      { id: objectId, data },
      {
        onSuccess: () => {
          navigate(`/objects/${objectId}`);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !object) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertTriangle className="h-12 w-12 text-danger-500 mb-4" />
          <h2 className="text-lg font-semibold text-[rgb(var(--color-text))]">
            Объект не найден
          </h2>
          <p className="text-sm text-[rgb(var(--color-text-secondary))] mt-1 mb-4">
            Возможно, объект был удален или у вас нет доступа
          </p>
          <Link to="/objects">
            <Button variant="secondary">Вернуться к списку</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <Link
          to={`/objects/${object.id}`}
          className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))] mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад к объекту
        </Link>
        <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">
          Редактирование объекта
        </h1>
        <p className="text-sm text-[rgb(var(--color-text-secondary))] mt-1">{object.name}</p>
      </div>

      <div className="max-w-3xl">
        <ObjectForm
          object={object}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/objects/${object.id}`)}
          isSubmitting={updateObject.isPending}
        />
      </div>
    </div>
  );
}
