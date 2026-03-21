import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Button, Card, Input, Spinner } from '@/shared/ui';
import { useDefect, useUpdateDefect, useCategories, useCriticalities } from '../hooks';
import type { UpdateDefectData } from '../types';

export function DefectEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: defect, isLoading, isError } = useDefect(id ?? undefined);
  const { data: categories } = useCategories();
  const { data: criticalities } = useCriticalities();
  const updateDefect = useUpdateDefect();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [criticalityId, setCriticalityId] = useState<string | undefined>();
  const [initialized, setInitialized] = useState(false);

  if (defect && !initialized) {
    setTitle(defect.title);
    setDescription(defect.description ?? '');
    setLocation(defect.location || '');
    setCategoryId(defect.category?.id);
    setCriticalityId(defect.criticality?.id);
    setInitialized(true);
  }

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!defect) return;

      const data: UpdateDefectData = {
        title,
        description,
        location: location || undefined,
        category_id: categoryId ?? undefined,
        criticality_id: criticalityId ?? undefined,
      };

      try {
        await updateDefect.mutateAsync({ id: defect.id, data });
        navigate(`/defects/${defect.id}`);
      } catch (error) {
        console.error('Failed to update defect:', error);
      }
    },
    [defect, title, description, location, categoryId, criticalityId, updateDefect, navigate]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !defect) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-xl border border-danger-200 bg-danger-50 p-4 text-danger-700 dark:border-danger-800 dark:bg-danger-900/20 dark:text-danger-400">
          Дефект не найден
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
          Редактирование дефекта {defect.code}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl">
        <Card className="mb-6">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Заголовок <span className="text-danger-500">*</span>
              </label>
              <Input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Описание <span className="text-danger-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                required
                className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Местоположение
              </label>
              <Input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Этаж, секция, помещение..."
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Категория
              </label>
              <select
                value={categoryId || ''}
                onChange={(e) => setCategoryId(e.target.value || undefined)}
                className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
              >
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
                Критичность
              </label>
              <select
                value={criticalityId || ''}
                onChange={(e) => setCriticalityId(e.target.value || undefined)}
                className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
              >
                {criticalities?.map((crit) => (
                  <option key={crit.id} value={crit.id}>
                    {crit.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Отмена
          </Button>
          <Button type="submit" disabled={updateDefect.isPending}>
            {updateDefect.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Сохранить
          </Button>
        </div>
      </form>
    </div>
  );
}
