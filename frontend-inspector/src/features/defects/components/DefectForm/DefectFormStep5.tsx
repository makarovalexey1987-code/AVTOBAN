import { Building2, MapPin, Tag, AlertTriangle, FileText, Image, UserPlus } from 'lucide-react';
import { Card } from '@/shared/ui';
import { useCategories, useCriticalities } from '../../hooks';
import { DuplicateChecker } from '../DuplicateChecker';

interface DefectFormStep5Props {
  objectId: string | number | undefined;
  objectName: string;
  location: string;
  categoryId: string | undefined;
  criticalityId: string | undefined;
  contractorId?: number;
  contractorName?: string;
  title: string;
  description: string;
  filesCount: number;
}

export function DefectFormStep5({
  objectId,
  objectName,
  location,
  categoryId,
  criticalityId,
  contractorId,
  contractorName,
  title,
  description,
  filesCount,
}: DefectFormStep5Props) {
  const { data: categories } = useCategories();
  const { data: criticalities } = useCriticalities();

  const category = categories?.find((c) => c.id === categoryId);
  const criticality = criticalities?.find((c) => c.id === criticalityId);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-4 text-lg font-semibold text-[rgb(var(--color-text))]">
          Проверьте данные
        </h3>

        <DuplicateChecker
          objectId={objectId}
          categoryId={categoryId}
          location={location}
        />

        <Card className="mt-4">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
              <div>
                <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Объект
                </p>
                <p className="text-[rgb(var(--color-text))]">{objectName || '-'}</p>
              </div>
            </div>

            {location && (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                <div>
                  <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                    Местоположение
                  </p>
                  <p className="text-[rgb(var(--color-text))]">{location}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <UserPlus className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
              <div>
                <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Подрядчик
                </p>
                <p className="text-[rgb(var(--color-text))]">{contractorName || 'Не назначен'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Tag className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
              <div>
                <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Категория
                </p>
                <p className="text-[rgb(var(--color-text))]">{category?.name || '-'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
              <div>
                <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Критичность
                </p>
                {criticality && (
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: criticality.color }}
                    />
                    <span className="text-[rgb(var(--color-text))]">{criticality.name}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FileText className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
              <div>
                <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Заголовок
                </p>
                <p className="text-[rgb(var(--color-text))]">{title || '-'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <FileText className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
              <div>
                <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Описание
                </p>
                <p className="whitespace-pre-wrap text-[rgb(var(--color-text))]">
                  {description || '-'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Image className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
              <div>
                <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Медиафайлы
                </p>
                <p className="text-[rgb(var(--color-text))]">
                  {filesCount > 0 ? `${filesCount} файл(ов)` : 'Не прикреплены'}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
