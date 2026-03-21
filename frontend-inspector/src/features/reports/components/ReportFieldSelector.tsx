import { useState } from 'react';

interface Field {
  id: string;
  name: string;
  required?: boolean;
}

interface ReportFieldSelectorProps {
  availableFields: Field[];
  selectedFields: string[];
  onChange: (fields: string[]) => void;
}

const DEFAULT_FIELDS: Field[] = [
  { id: 'code', name: 'Код дефекта', required: true },
  { id: 'title', name: 'Название' },
  { id: 'description', name: 'Описание' },
  { id: 'object', name: 'Объект' },
  { id: 'category', name: 'Категория' },
  { id: 'criticality', name: 'Критичность' },
  { id: 'status', name: 'Статус' },
  { id: 'contractor', name: 'Подрядчик' },
  { id: 'detected_at', name: 'Дата обнаружения' },
  { id: 'resolution_deadline', name: 'Срок устранения' },
  { id: 'created_by', name: 'Автор' },
  { id: 'location', name: 'Местоположение' },
];

export function ReportFieldSelector({
  availableFields = DEFAULT_FIELDS,
  selectedFields,
  onChange,
}: ReportFieldSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFields = availableFields.filter((field) =>
    field.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleField = (fieldId: string) => {
    const field = availableFields.find((f) => f.id === fieldId);
    if (field?.required) return;

    if (selectedFields.includes(fieldId)) {
      onChange(selectedFields.filter((id) => id !== fieldId));
    } else {
      onChange([...selectedFields, fieldId]);
    }
  };

  const handleSelectAll = () => {
    onChange(availableFields.map((f) => f.id));
  };

  const handleDeselectAll = () => {
    onChange(availableFields.filter((f) => f.required).map((f) => f.id));
  };

  return (
    <div className="space-y-4 p-4 bg-[rgb(var(--color-surface))]/50 rounded-lg border border-[rgb(var(--color-border))]">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100">
          Поля отчета
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSelectAll}
            className="text-sm text-accent-500 dark:text-accent-400 hover:underline"
          >
            Выбрать все
          </button>
          <span className="text-secondary-400">|</span>
          <button
            type="button"
            onClick={handleDeselectAll}
            className="text-sm text-accent-500 dark:text-accent-400 hover:underline"
          >
            Сбросить
          </button>
        </div>
      </div>

      <input
        type="text"
        placeholder="Поиск полей..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-md bg-[rgb(var(--color-surface))]/70 text-secondary-900 dark:text-secondary-100"
      />

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
        {filteredFields.map((field) => (
          <label
            key={field.id}
            className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-secondary-100/50 dark:hover:bg-secondary-700/50 ${
              field.required ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          >
            <input
              type="checkbox"
              checked={selectedFields.includes(field.id)}
              onChange={() => handleToggleField(field.id)}
              disabled={field.required}
              className="w-4 h-4 text-accent-500 border-secondary-300 rounded focus:ring-accent-500"
            />
            <span className="text-sm text-secondary-700 dark:text-secondary-200">
              {field.name}
              {field.required && (
                <span className="ml-1 text-xs text-secondary-500">(обязательное)</span>
              )}
            </span>
          </label>
        ))}
      </div>

      <p className="text-sm text-secondary-500 dark:text-secondary-400">
        Выбрано полей: {selectedFields.length} из {availableFields.length}
      </p>
    </div>
  );
}
