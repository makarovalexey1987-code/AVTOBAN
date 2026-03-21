import { useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Copy,
  MapPin,
  Calendar,
  Building2,
  User,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { Button, Card, Spinner } from '@/shared/ui';
import { formatDate } from '@/shared/lib/formatters';
import { useUIStore } from '@/app/store/uiStore';
import {
  useDefect,
  useConfirmClosure,
  useRejectClosure,
  useDeleteMedia,
} from '../hooks';
import {
  DefectStatusBadge,
  DefectTimeline,
  MediaGallery,
  DefectReviewPanel,
  DefectDisputePanel,
  SendToContractorControl,
} from '../components';

type TabId = 'info' | 'media' | 'history';

const TABS: { id: TabId; label: string }[] = [
  { id: 'info', label: 'Информация' },
  { id: 'media', label: 'Медиа' },
  { id: 'history', label: 'История' },
];

export function DefectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('info');

  const { data: defect, isLoading, isError } = useDefect(id ?? undefined);
  const confirmClosure = useConfirmClosure();
  const rejectClosure = useRejectClosure();
  const deleteMedia = useDeleteMedia();
  const addToast = useUIStore((s) => s.addToast);

  const handleConfirmClosure = useCallback(
    async (comment?: string) => {
      if (!defect) return;
      try {
        await confirmClosure.mutateAsync({ id: defect.id, comment });
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Ошибка подтверждения закрытия',
          message: err instanceof Error ? err.message : 'Не удалось подтвердить закрытие дефекта',
        });
        throw err;
      }
    },
    [addToast, defect, confirmClosure]
  );

  const handleRejectClosure = useCallback(
    async (comment: string) => {
      if (!defect) return;
      try {
        await rejectClosure.mutateAsync({ id: defect.id, comment });
      } catch (err) {
        addToast({
          type: 'error',
          title: 'Ошибка отклонения закрытия',
          message: err instanceof Error ? err.message : 'Не удалось отклонить закрытие дефекта',
        });
        throw err;
      }
    },
    [addToast, defect, rejectClosure]
  );

  const handleDeleteMedia = useCallback(
    (mediaId: number | string) => {
      if (!defect) return;
      deleteMedia.mutate({ defectId: defect.id, mediaId: String(mediaId) });
    },
    [defect, deleteMedia]
  );

  const isOverdue =
    defect?.resolution_deadline && new Date(defect.resolution_deadline) < new Date();
  const hasMedia = (defect?.media?.length ?? 0) > 0;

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
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">
                {defect.code}
              </h1>
              <DefectStatusBadge status={defect.status ?? { name: defect.status_name ?? '—', color: defect.status_color ?? '#6b7280' }} />
              {isOverdue && (
                <span className="flex items-center gap-1 rounded-full bg-danger-100 px-2 py-0.5 text-xs font-medium text-danger-700 dark:bg-danger-900/50 dark:text-danger-400">
                  <AlertTriangle className="h-3 w-3" />
                  Просрочен
                </span>
              )}
            </div>
            <p className="text-[rgb(var(--color-text-secondary))]">{defect.title}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <SendToContractorControl
            defect={defect}
            buttonText={
              defect.assigned_contractor_id || defect.assigned_contractor?.id
                ? 'Передать подрядчику'
                : 'Назначить подрядчика'
            }
          />
          <Link to={`/defects/new?copy=${defect.id}`}>
            <Button variant="outline">
              <Copy className="mr-2 h-4 w-4" />
              Копировать
            </Button>
          </Link>
          <Link to={`/defects/${defect.id}/edit`}>
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Редактировать
            </Button>
          </Link>
        </div>
      </div>

      <DefectDisputePanel defect={defect} />

      <DefectReviewPanel
        defect={defect}
        onConfirm={handleConfirmClosure}
        onReject={handleRejectClosure}
        isLoading={confirmClosure.isPending || rejectClosure.isPending}
        hasMedia={hasMedia}
      />

      <div className="mb-6 mt-4 border-b border-[rgb(var(--color-border))]">
        <div className="flex gap-4">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'info' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">
              Основная информация
            </h3>
            <div className="space-y-4">
              {defect.object && (
                <div className="flex items-start gap-3">
                  <Building2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">Объект</p>
                    <p className="text-[rgb(var(--color-text))]">{defect.object.name}</p>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      {defect.object.address}
                    </p>
                  </div>
                </div>
              )}

              {defect.location && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      Местоположение
                    </p>
                    <p className="text-[rgb(var(--color-text))]">{defect.location}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                <div>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                    Дата обнаружения
                  </p>
                  <p className="text-[rgb(var(--color-text))]">
                    {formatDate(defect.detected_at)}
                  </p>
                </div>
              </div>

              {defect.created_by && (
                <div className="flex items-start gap-3">
                  <User className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">Автор</p>
                    <p className="text-[rgb(var(--color-text))]">
                      {defect.created_by.fullName ?? (defect.created_by as { full_name?: string }).full_name ?? '—'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">
              Классификация и сроки
            </h3>
            <div className="space-y-4">
              {defect.category && (
                <div>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">Категория</p>
                  <p className="text-[rgb(var(--color-text))]">{defect.category.name}</p>
                </div>
              )}

              {defect.criticality && (
                <div>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">Критичность</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: defect.criticality.color }}
                    />
                    <span className="text-[rgb(var(--color-text))]">
                      {defect.criticality.name}
                    </span>
                  </div>
                </div>
              )}

              {defect.response_deadline && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      Срок реакции
                    </p>
                    <p className="text-[rgb(var(--color-text))]">
                      {formatDate(defect.response_deadline)}
                    </p>
                  </div>
                </div>
              )}

              {defect.resolution_deadline && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      Срок устранения
                    </p>
                    <p
                      className={
                        isOverdue
                          ? 'text-danger-600'
                          : 'text-[rgb(var(--color-text))]'
                      }
                    >
                      {formatDate(defect.resolution_deadline)}
                    </p>
                  </div>
                </div>
              )}

              {defect.assigned_contractor && (
                <div>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                    Назначенный подрядчик
                  </p>
                  <p className="text-[rgb(var(--color-text))]">
                    {defect.assigned_contractor.name}
                  </p>
                </div>
              )}
            </div>
          </Card>

          <Card className="lg:col-span-2">
            <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">Описание</h3>
            <p className="whitespace-pre-wrap text-[rgb(var(--color-text))]">
              {defect.description}
            </p>
          </Card>
        </div>
      )}

      {activeTab === 'media' && (
        <Card>
          <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">Медиафайлы</h3>
          <MediaGallery
            media={defect.media}
            onDelete={handleDeleteMedia}
            canDelete={!defect.status?.is_final}
          />
        </Card>
      )}

      {activeTab === 'history' && (
        <Card>
          <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">
            История изменений
          </h3>
          <DefectTimeline defectId={defect.id} />
        </Card>
      )}
    </div>
  );
}
