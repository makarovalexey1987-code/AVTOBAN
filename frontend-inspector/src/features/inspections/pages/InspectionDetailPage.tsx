import { useState, useCallback, useRef, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Building2,
  User,
  Clock,
  UserPlus,
  Upload,
  Trash2,
} from 'lucide-react';
import { Button, Card, Spinner, Modal } from '@/shared/ui';
import { formatDate, formatDateTime } from '@/shared/lib/formatters';
import { getMediaUrl } from '@/shared/lib/mediaUrl';
import { useQuery } from '@tanstack/react-query';
import {
  useInspection,
  useInspectionMedia,
  useStartInspection,
  useCompleteInspection,
  useCancelInspection,
  useInviteParticipant,
  useInspectionInviteOptions,
  useAddDefect,
  useRemoveDefect,
  useUploadInspectionMedia,
  useDeleteInspectionMedia,
  useGenerateAct,
  useDownloadAct,
} from '../hooks';
import type { InspectionMediaDefectItem, InspectionMediaInspectionItem } from '../types';
import { getDefects } from '@/features/defects/api';
import { useContractors } from '@/features/objects/hooks';
import {
  InspectionStatusBadge,
  InviteContractorModal,
  InspectionDefects,
  InspectionActPreview,
  InspectionTimeline,
  InspectionActionsMenu,
  InspectionProgress,
} from '../components';

type TabId = 'overview' | 'defects' | 'media' | 'act';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Обзор' },
  { id: 'defects', label: 'Дефекты' },
  { id: 'media', label: 'Медиа' },
  { id: 'act', label: 'Акт' },
];

export function InspectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [resultSummary, setResultSummary] = useState('');
  const [cancelReason, setCancelReason] = useState('');

  const inspectionId = id?.trim() || undefined;
  const { data: inspection, isLoading, isError } = useInspection(inspectionId);
  const { data: mediaItems = [], isLoading: isMediaLoading } = useInspectionMedia(
    inspection?.id
  );
  const uploadInspectionMedia = useUploadInspectionMedia();
  const deleteInspectionMedia = useDeleteInspectionMedia();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startInspection = useStartInspection();
  const completeInspection = useCompleteInspection();
  const cancelInspection = useCancelInspection();
  const inviteParticipant = useInviteParticipant();
  const { data: inviteOptions, isLoading: isInviteOptionsLoading } =
    useInspectionInviteOptions(
      inspection?.id,
      isInviteModalOpen
    );
  const {
    data: contractors,
    isLoading: isContractorsLoading,
    isFetching: isContractorsFetching,
  } = useContractors();
  const addDefect = useAddDefect();
  const removeDefect = useRemoveDefect();
  const generateAct = useGenerateAct();
  const downloadAct = useDownloadAct();

  const objectId = inspection?.object?.id;
  const { data: defectsData } = useQuery({
    queryKey: ['defects', 'object', objectId],
    queryFn: () => getDefects({ object: String(objectId!) }),
    enabled: !!objectId,
    staleTime: 1000 * 60,
  });
  const objectDefects = defectsData?.results ?? [];

  const handleStart = useCallback(() => {
    if (!inspection) return;
    startInspection.mutate(inspection.id);
  }, [inspection, startInspection]);

  const handleComplete = useCallback(() => {
    if (!inspection) return;
    completeInspection.mutate(
      { id: inspection.id, result_summary: resultSummary },
      {
        onSuccess: () => {
          setIsCompleteModalOpen(false);
          setResultSummary('');
        },
      }
    );
  }, [inspection, completeInspection, resultSummary]);

  const handleCancel = useCallback(() => {
    if (!inspection) return;
    cancelInspection.mutate(
      { id: inspection.id, reason: cancelReason },
      {
        onSuccess: () => {
          setIsCancelModalOpen(false);
          setCancelReason('');
        },
      }
    );
  }, [inspection, cancelInspection, cancelReason]);

  const handleInvite = useCallback(
    (data: Parameters<typeof inviteParticipant.mutate>[0]['data']) => {
      if (!inspection) return;
      inviteParticipant.mutate({ id: inspection.id, data });
    },
    [inspection, inviteParticipant]
  );

  const handleAddDefect = useCallback(
    (defectId: string, notes?: string) => {
      if (!inspection) return;
      addDefect.mutate({ inspectionId: inspection.id, defectId, notes });
    },
    [inspection, addDefect]
  );

  const handleRemoveDefect = useCallback(
    (defectId: string) => {
      if (!inspection) return;
      removeDefect.mutate({ inspectionId: inspection.id, defectId });
    },
    [inspection, removeDefect]
  );

  const availableDefects = objectDefects.map((d) => ({
    id: d.id,
    code: d.code,
    title: d.title,
  }));

  const handleGenerateAct = useCallback(() => {
    if (!inspection) return;
    generateAct.mutate(inspection.id);
  }, [inspection, generateAct]);

  const handleDownloadAct = useCallback(() => {
    if (!inspection) return;
    downloadAct.mutate(inspection.id);
  }, [inspection, downloadAct]);

  const handlePickInspectionMedia = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleInspectionMediaFiles = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files?.length || !inspection) return;
      uploadInspectionMedia.mutate(
        { id: inspection.id, files: Array.from(files) },
        {
          onSettled: () => {
            event.target.value = '';
          },
        }
      );
    },
    [inspection, uploadInspectionMedia]
  );

  const handleDeleteInspectionMedia = useCallback(
    (mediaId: string) => {
      if (!inspection) return;
      deleteInspectionMedia.mutate({
        inspectionId: inspection.id,
        mediaId,
      });
    },
    [inspection, deleteInspectionMedia]
  );

  const fromDefectMedia = useMemo(
    () =>
      mediaItems.filter(
        (m): m is InspectionMediaDefectItem => m.source === 'defect'
      ),
    [mediaItems]
  );
  const fromInspectionMediaOnly = useMemo(
    () =>
      mediaItems.filter(
        (m): m is InspectionMediaInspectionItem => m.source === 'inspection'
      ),
    [mediaItems]
  );
  const mediaTabCount = inspection?.media_count ?? 0;
  const canUploadInspectionMedia = inspection?.status?.code === 'IN_PROGRESS';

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

  const status = inspection.status ?? {
    id: 0,
    name: '',
    code: '',
    color: '#6B7280',
  };
  const defects = inspection.defects ?? [];
  const participants = inspection.participants ?? [];
  const canManage =
    status.code !== 'COMPLETED' && status.code !== 'CANCELLED';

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
                {inspection.code}
              </h1>
              <InspectionStatusBadge status={status} />
            </div>
            <p className="text-[rgb(var(--color-text-secondary))]">{inspection.title}</p>
          </div>
        </div>

        <InspectionActionsMenu
          status={status}
          onStart={handleStart}
          onComplete={() => setIsCompleteModalOpen(true)}
          onCancel={() => setIsCancelModalOpen(true)}
          onEdit={() => navigate(`/inspections/${inspection.id}/edit`)}
          isStarting={startInspection.isPending}
        />
      </div>

      <InspectionProgress status={status} className="mb-6" />

      <div className="mb-6 border-b border-[rgb(var(--color-border))]">
        <div className="flex gap-4 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
              }`}
            >
              {tab.label}
              {tab.id === 'defects' && ` (${defects.length})`}
              {tab.id === 'media' && ` (${mediaTabCount})`}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">
                Основная информация
              </h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Building2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">Объект</p>
                    <p className="text-[rgb(var(--color-text))]">{inspection.object.name}</p>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      {inspection.object.address}
                    </p>
                  </div>
                </div>

                {inspection.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                    <div>
                      <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Место проведения
                      </p>
                      <p className="text-[rgb(var(--color-text))]">{inspection.location}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      Запланированная дата
                    </p>
                    <p className="text-[rgb(var(--color-text))]">
                      {formatDate(inspection.planned_date)}
                      {inspection.planned_time && ` в ${inspection.planned_time}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">Организатор</p>
                    <p className="text-[rgb(var(--color-text))]">
                      {inspection.created_by.fullName}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">
                Фактическое проведение
              </h3>
              <div className="space-y-4">
                {inspection.actual_start ? (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                    <div>
                      <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Начало осмотра
                      </p>
                      <p className="text-[rgb(var(--color-text))]">
                        {formatDateTime(inspection.actual_start)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-[rgb(var(--color-text-secondary))]">
                    Осмотр еще не начат
                  </p>
                )}

                {inspection.actual_end && (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                    <div>
                      <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Окончание осмотра
                      </p>
                      <p className="text-[rgb(var(--color-text))]">
                        {formatDateTime(inspection.actual_end)}
                      </p>
                    </div>
                  </div>
                )}

                {inspection.completed_by && (
                  <div className="flex items-start gap-3">
                    <User className="mt-0.5 h-5 w-5 flex-shrink-0 text-[rgb(var(--color-text-secondary))]" />
                    <div>
                      <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                        Завершил
                      </p>
                      <p className="text-[rgb(var(--color-text))]">
                        {inspection.completed_by.fullName}
                      </p>
                    </div>
                  </div>
                )}

                {inspection.result_summary && (
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                      Результат осмотра
                    </p>
                    <p className="mt-1 rounded-lg bg-[rgb(var(--color-surface-soft))]/70 p-3 text-[rgb(var(--color-text))]">
                      {inspection.result_summary}
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {inspection.description && (
              <Card>
                <h3 className="mb-4 font-semibold text-[rgb(var(--color-text))]">Описание</h3>
                <p className="whitespace-pre-wrap text-[rgb(var(--color-text))]">
                  {inspection.description}
                </p>
              </Card>
            )}

            <InspectionTimeline inspection={inspection} />
          </div>

          <div className="space-y-6">
            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-[rgb(var(--color-text))]">
                  Участники ({participants.length})
                </h3>
                {canManage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsInviteModalOpen(true)}
                  >
                    <UserPlus className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {participants.length === 0 ? (
                <p className="py-4 text-center text-sm text-[rgb(var(--color-text-secondary))]">
                  Участники не добавлены
                </p>
              ) : (
                <div className="space-y-3">
                  {participants.slice(0, 5).map((participant) => (
                    <div
                      key={participant.id}
                      className="flex items-center gap-3"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-100 dark:bg-secondary-800">
                        <User className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[rgb(var(--color-text))]">
                          {participant.user?.fullName || participant.contractor?.name}
                        </p>
                        <p className="text-xs text-[rgb(var(--color-text-secondary))]">
                          {participant.role === 'ORGANIZER' && 'Организатор'}
                          {participant.role === 'INSPECTOR' && 'Инспектор'}
                          {participant.role === 'CONTRACTOR_REP' && 'Подрядчик'}
                          {participant.role === 'OBSERVER' && 'Наблюдатель'}
                        </p>
                      </div>
                    </div>
                  ))}
                  {participants.length > 5 && (
                    <p className="text-center text-sm text-primary-600">
                      +{participants.length - 5} еще
                    </p>
                  )}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'defects' && (
        <InspectionDefects
          defects={defects}
          canManage={canManage}
          onAdd={handleAddDefect}
          onRemove={handleRemoveDefect}
          availableDefects={availableDefects}
        />
      )}

      {activeTab === 'media' && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold text-[rgb(var(--color-text))]">Медиафайлы</h3>
            {canUploadInspectionMedia && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleInspectionMediaFiles}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePickInspectionMedia}
                  disabled={uploadInspectionMedia.isPending}
                  leftIcon={<Upload className="h-4 w-4" />}
                >
                  Загрузить
                </Button>
              </>
            )}
          </div>

          {isMediaLoading ? (
            <div className="flex justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : (
            <div className="space-y-8">
              <section>
                <h4 className="mb-3 text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Из дефектов
                </h4>
                {fromDefectMedia.length === 0 ? (
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                    Нет медиа из дефектов
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                    {fromDefectMedia.map((item) => (
                      <div key={item.id} className="space-y-2">
                        <div className="aspect-square overflow-hidden rounded-lg border border-[rgb(var(--color-border))]">
                          {item.file_type === 'IMAGE' ? (
                            <Link
                              to={`/defects/${item.defect_id}`}
                              className="block h-full w-full transition-opacity hover:opacity-90"
                            >
                              <img
                                src={getMediaUrl(item.thumbnail || item.file)}
                                alt={item.description || ''}
                                className="h-full w-full object-cover"
                              />
                            </Link>
                          ) : item.file_type === 'VIDEO' ? (
                            <Link
                              to={`/defects/${item.defect_id}`}
                              className="block h-full w-full transition-opacity hover:opacity-90"
                            >
                              <video
                                src={getMediaUrl(item.file)}
                                className="h-full w-full object-cover"
                                controls
                                muted
                              />
                            </Link>
                          ) : (
                            <a
                              href={getMediaUrl(item.file)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex h-full w-full flex-col items-center justify-center gap-1 bg-secondary-100 px-2 text-center dark:bg-secondary-800"
                            >
                              <span className="text-xs text-[rgb(var(--color-text-secondary))]">
                                Документ
                              </span>
                              <span className="text-[10px] text-primary-600 underline">
                                Открыть
                              </span>
                            </a>
                          )}
                        </div>
                        <p className="truncate text-xs">
                          <Link
                            to={`/defects/${item.defect_id}`}
                            className="text-primary-600 hover:underline"
                          >
                            {item.defect_code || item.defect_title || 'Дефект'}
                          </Link>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <h4 className="mb-3 text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  Добавлено в осмотр
                </h4>
                {fromInspectionMediaOnly.length === 0 ? (
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                    Файлы не загружены
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                    {fromInspectionMediaOnly.map((item) => (
                      <div
                        key={item.id}
                        className="relative aspect-square overflow-hidden rounded-lg border border-[rgb(var(--color-border))]"
                      >
                        {canUploadInspectionMedia && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-1 top-1 z-10 h-8 w-8 min-w-0 border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]/90 p-0 text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/30"
                            onClick={() => handleDeleteInspectionMedia(item.id)}
                            disabled={deleteInspectionMedia.isPending}
                            aria-label="Удалить файл"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                        {item.file_type === 'IMAGE' ? (
                          <img
                            src={getMediaUrl(item.thumbnail || item.file)}
                            alt={item.description || ''}
                            className="h-full w-full object-cover"
                          />
                        ) : item.file_type === 'VIDEO' ? (
                          <video
                            src={getMediaUrl(item.file)}
                            className="h-full w-full object-cover"
                            controls
                            muted
                          />
                        ) : (
                          <a
                            href={getMediaUrl(item.file)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-full w-full flex-col items-center justify-center gap-1 bg-secondary-100 px-2 text-center dark:bg-secondary-800"
                          >
                            <span className="text-xs text-[rgb(var(--color-text-secondary))]">
                              Документ
                            </span>
                            <span className="text-[10px] text-primary-600 underline">
                              Открыть
                            </span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </Card>
      )}

      {activeTab === 'act' && (
        <InspectionActPreview
          act={inspection.act}
          canGenerate={status.code === 'COMPLETED'}
          onGenerate={handleGenerateAct}
          onDownload={handleDownloadAct}
          isGenerating={generateAct.isPending}
          isDownloading={downloadAct.isPending}
        />
      )}

      <InviteContractorModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        onInvite={handleInvite}
        isLoading={inviteParticipant.isPending}
        users={inviteOptions?.users ?? []}
        contractors={contractors ?? []}
        isOptionsLoading={
          isInviteOptionsLoading ||
          isContractorsLoading ||
          isContractorsFetching
        }
      />

      <Modal
        isOpen={isCompleteModalOpen}
        onClose={() => setIsCompleteModalOpen(false)}
        title="Завершение осмотра"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Результат осмотра
            </label>
            <textarea
              className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
              rows={4}
              value={resultSummary}
              onChange={(e) => setResultSummary(e.target.value)}
              placeholder="Опишите результаты осмотра"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsCompleteModalOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleComplete} disabled={completeInspection.isPending}>
              Завершить
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Отмена осмотра"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[rgb(var(--color-text))]">
              Причина отмены
            </label>
            <textarea
              className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] px-3 py-2 text-sm text-[rgb(var(--color-text))]"
              rows={4}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Укажите причину отмены"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsCancelModalOpen(false)}>
              Назад
            </Button>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={cancelInspection.isPending || !cancelReason}
              className="border-danger-500 text-danger-600 hover:bg-danger-50"
            >
              Отменить осмотр
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
