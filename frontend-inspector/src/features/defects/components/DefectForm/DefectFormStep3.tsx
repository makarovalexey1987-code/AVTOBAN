import { Input } from '@/shared/ui';

interface DefectFormStep3Props {
  title: string;
  description: string;
  onTitleChange: (title: string) => void;
  onDescriptionChange: (description: string) => void;
}

export function DefectFormStep3({
  title,
  description,
  onTitleChange,
  onDescriptionChange,
}: DefectFormStep3Props) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-4 text-lg font-semibold text-[rgb(var(--color-text))]">
          Описание дефекта
        </h3>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Заголовок <span className="text-danger-500">*</span>
            </label>
            <Input
              type="text"
              placeholder="Краткое описание дефекта"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              maxLength={200}
            />
            <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">
              {title.length}/200 символов
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Подробное описание <span className="text-danger-500">*</span>
            </label>
            <textarea
              placeholder="Опишите дефект подробно: что именно обнаружено, где находится, какие последствия..."
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              rows={6}
              className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))] placeholder:text-[rgb(var(--color-text-secondary))]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
