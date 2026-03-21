import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Save, Loader2, AlertTriangle } from 'lucide-react';
import { Button, Card, Modal } from '@/shared/ui';
import { useUIStore } from '@/app/store/uiStore';
import { apiClient } from '@/shared/api';
import { useMediaQuery } from '@/shared/hooks';
import { useContractors } from '@/features/objects/hooks';
import { useCreateDefect, useDefect, useTemplates, useUploadMedia } from '../../hooks';
import type { DefectDraft, CreateDefectData } from '../../types';
import { DefectFormStep1 } from './DefectFormStep1';
import { DefectFormStep2 } from './DefectFormStep2';
import { DefectFormStep3 } from './DefectFormStep3';
import { DefectFormStep4 } from './DefectFormStep4';
import { DefectFormStep5 } from './DefectFormStep5';

const DRAFT_KEY = 'defect_draft';
const AUTOSAVE_INTERVAL = 30000;

const STEPS = [
  { id: 1, title: 'Объект', shortTitle: 'Объект' },
  { id: 2, title: 'Категория', shortTitle: 'Категория' },
  { id: 3, title: 'Описание', shortTitle: 'Описание' },
  { id: 4, title: 'Медиа', shortTitle: 'Медиа' },
  { id: 5, title: 'Проверка', shortTitle: 'Проверка' },
];

const ROAD_ADDRESS_REGEX =
  /^(?:(.+?)[,\s]+)?км\s*(\d+(?:[.,]\d+)?)(?:\+(\d+))?(?:[,\s]+(?:направление\s+)?(.+))?$/i;

function buildRoadAddress(location: string, objectName: string) {
  const normalized = location.trim();
  const match = normalized.match(ROAD_ADDRESS_REGEX);

  if (match) {
    const roadName = (match[1] ?? '').trim() || objectName.trim() || 'Без уточнения';
    const kmRaw = (match[2] ?? '0').replace(',', '.');
    const km = Number.parseFloat(kmRaw);
    const picketRaw = (match[3] ?? '').trim();
    const direction = (match[4] ?? '').trim();

    return {
      road_name: roadName,
      km: Number.isFinite(km) ? km : 0,
      ...(picketRaw ? { picket: Number.parseInt(picketRaw, 10) } : {}),
      ...(direction ? { direction } : {}),
    };
  }

  return {
    road_name: normalized || objectName.trim() || 'Без уточнения',
    km: 0,
    ...(normalized ? { direction: normalized } : {}),
  };
}

export function DefectForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const addToast = useUIStore((s) => s.addToast);
  const isMobile = useMediaQuery('(max-width: 768px)');
  const createDefect = useCreateDefect();
  const uploadMedia = useUploadMedia();

  const copyId = searchParams.get('copy');
  const templateId = searchParams.get('template');
  const objectIdParam = searchParams.get('object');

  const [step, setStep] = useState(1);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [showDraftRecoveryModal, setShowDraftRecoveryModal] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [objectId, setObjectId] = useState<string | number | undefined>();
  const [objectName, setObjectName] = useState('');
  const [location, setLocation] = useState('');
  const [contractorId, setContractorId] = useState<number | undefined>();
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [criticalityId, setCriticalityId] = useState<string | undefined>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  const { data: sourceDefect } = useDefect(copyId ?? undefined);
  const { data: templates } = useTemplates();
  const { data: contractors } = useContractors();

  const contractorNameForReview = useMemo(() => {
    const c = contractors?.find((x) => x.id === contractorId);
    if (!c) return undefined;
    return c.inn ? `${c.name} (ИНН ${c.inn})` : c.name;
  }, [contractors, contractorId]);

  useEffect(() => {
    if (sourceDefect) {
      const obj = sourceDefect.object;
      const cat = sourceDefect.category;
      const crit = sourceDefect.criticality;
      if (obj) {
        setObjectId(obj.id);
        setObjectName(obj.name);
      }
      setLocation(sourceDefect.location || '');
      if (cat) setCategoryId(String(cat.id));
      if (crit) setCriticalityId(String(crit.id));
      setTitle(sourceDefect.title);
      setDescription(sourceDefect.description ?? '');
      if (sourceDefect.assigned_contractor_id != null) {
        setContractorId(sourceDefect.assigned_contractor_id);
      }
    }
  }, [sourceDefect]);

  useEffect(() => {
    if (objectIdParam && !copyId && !templateId) {
      const id = Number(objectIdParam);
      if (!Number.isNaN(id)) {
        setObjectId(id);
        apiClient
          .get<{ name: string }>(`/objects/${id}`)
          .then((r) => setObjectName(r?.name ?? ''))
          .catch(() => {});
      }
    }
  }, [objectIdParam, copyId, templateId]);

  useEffect(() => {
    if (templateId && templates) {
      const template = templates.find((t) => t.id === Number(templateId));
      if (template) {
        setCategoryId(String(template.category.id));
        setCriticalityId(String(template.criticality.id));
        setTitle(template.title);
        setDescription(template.description);
      }
    }
  }, [templateId, templates]);

  useEffect(() => {
    if (!copyId && !templateId) {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        try {
          const draft: DefectDraft = JSON.parse(savedDraft);
          setDraftSavedAt(draft.saved_at || null);
          setShowDraftRecoveryModal(true);
        } catch {
          localStorage.removeItem(DRAFT_KEY);
        }
      }
    }
  }, [copyId, templateId]);

  const loadDraftFromStorage = useCallback(() => {
    const savedDraft = localStorage.getItem(DRAFT_KEY);
    if (savedDraft) {
      try {
        const draft: DefectDraft = JSON.parse(savedDraft);
        setObjectId(draft.object_id);
        setLocation(draft.location || '');
        setCategoryId(draft.category_id);
        setCriticalityId(draft.criticality_id);
        if (draft.contractor_id != null) {
          const id = Number(draft.contractor_id);
          setContractorId(Number.isNaN(id) ? undefined : id);
        }
        setTitle(draft.title || '');
        setDescription(draft.description || '');
        setStep(draft.step || 1);
        if (draft.saved_at) {
          setLastSavedAt(new Date(draft.saved_at));
        }
      } catch {
        localStorage.removeItem(DRAFT_KEY);
      }
    }
    setShowDraftRecoveryModal(false);
  }, []);

  const discardDraftAndStartNew = useCallback(() => {
    localStorage.removeItem(DRAFT_KEY);
    setShowDraftRecoveryModal(false);
  }, []);

  const saveDraft = useCallback(() => {
    const draft: DefectDraft = {
      object_id: objectId != null ? String(objectId) : undefined,
      location,
      category_id: categoryId,
      criticality_id: criticalityId,
      contractor_id: contractorId != null ? String(contractorId) : undefined,
      title,
      description,
      step,
      saved_at: new Date().toISOString(),
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    setLastSavedAt(new Date());
  }, [objectId, location, categoryId, criticalityId, contractorId, title, description, step]);

  useEffect(() => {
    const interval = setInterval(saveDraft, AUTOSAVE_INTERVAL);
    return () => clearInterval(interval);
  }, [saveDraft]);

  const canGoNext = useCallback(() => {
    switch (step) {
      case 1:
        return !!objectId;
      case 2:
        return !!categoryId && !!criticalityId;
      case 3:
        return !!title.trim() && !!description.trim();
      case 4:
        return true;
      case 5:
        return true;
      default:
        return false;
    }
  }, [step, objectId, categoryId, criticalityId, title, description]);

  const getDisabledReason = useCallback((): string => {
    switch (step) {
      case 1:
        return 'Выберите объект';
      case 2:
        if (!categoryId && !criticalityId) return 'Выберите категорию и критичность';
        if (!categoryId) return 'Выберите категорию';
        if (!criticalityId) return 'Выберите критичность';
        return '';
      case 3:
        return 'Заполните заголовок и описание';
      default:
        return '';
    }
  }, [step, categoryId, criticalityId]);

  const handleNext = useCallback(() => {
    if (step < 5 && canGoNext()) {
      setStep(step + 1);
      saveDraft();
    }
  }, [step, canGoNext, saveDraft]);

  const handlePrev = useCallback(() => {
    if (step > 1) {
      setStep(step - 1);
    }
  }, [step]);

  const handleSubmit = useCallback(async () => {
    if (!objectId || !categoryId || !criticalityId || !title || !description) {
      return;
    }

    const data: CreateDefectData = {
      object_id: objectId as string | number,
      category_id: categoryId ?? '',
      criticality_id: criticalityId ?? '',
      title,
      description,
      location: location || undefined,
      road_address: buildRoadAddress(location, objectName),
      detected_at: new Date().toISOString().split('T')[0],
      ...(contractorId != null ? { assigned_contractor_id: contractorId } : {}),
    };

    try {
      const defect = await createDefect.mutateAsync(data);
      localStorage.removeItem(DRAFT_KEY);
      const rawId = defect?.id ?? (defect as { data?: { id?: number } })?.data?.id;
      const defectId = rawId != null ? String(rawId) : null;
      if (defectId) {
        if (files.length > 0) {
          try {
            await uploadMedia.mutateAsync({ defectId, files });
          } catch (mediaError) {
            console.error('Failed to upload media:', mediaError);
            addToast({
              type: 'error',
              title: 'Медиа не загружены',
              message:
                'Дефект создан, но файлы не удалось отправить. Попробуйте добавить их при редактировании.',
            });
          }
        }
        navigate(`/defects/${defectId}`);
      } else {
        console.error('Create defect: response missing id', defect);
      }
    } catch (error) {
      console.error('Failed to create defect:', error);
    }
  }, [
    objectId,
    categoryId,
    criticalityId,
    contractorId,
    title,
    description,
    location,
    objectName,
    files,
    createDefect,
    uploadMedia,
    navigate,
    addToast,
  ]);

  const handleObjectChange = useCallback((id: string | number | undefined, name?: string) => {
    setObjectId(id);
    if (name !== undefined) setObjectName(name);
  }, []);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <DefectFormStep1
            objectId={objectId}
            location={location}
            contractorId={contractorId}
            onObjectChange={handleObjectChange}
            onLocationChange={setLocation}
            onContractorChange={(id) => setContractorId(id)}
          />
        );
      case 2:
        return (
          <DefectFormStep2
            categoryId={categoryId}
            criticalityId={criticalityId}
          onCategoryChange={(id) => setCategoryId(id)}
          onCriticalityChange={(id) => setCriticalityId(id)}
          />
        );
      case 3:
        return (
          <DefectFormStep3
            title={title}
            description={description}
            onTitleChange={setTitle}
            onDescriptionChange={setDescription}
          />
        );
      case 4:
        return <DefectFormStep4 files={files} onFilesChange={setFiles} />;
      case 5:
        return (
          <DefectFormStep5
            objectId={objectId}
            objectName={objectName}
            location={location}
            categoryId={categoryId}
            criticalityId={criticalityId}
            contractorId={contractorId}
            contractorName={contractorNameForReview}
            title={title}
            description={description}
            filesCount={files.length}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full" data-testid="defect-form">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          {STEPS.map((s, index) => (
            <div key={s.id} className="flex items-center">
              <button
                type="button"
                onClick={() => s.id < step && setStep(s.id)}
                disabled={s.id > step}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                  s.id === step
                    ? 'bg-primary-500 text-white'
                    : s.id < step
                      ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                      : 'bg-secondary-100 text-secondary-500 dark:bg-secondary-800'
                }`}
              >
                {s.id}
              </button>
              {!isMobile && (
                <span
                  className={`ml-2 text-sm ${
                    s.id === step
                      ? 'font-medium text-[rgb(var(--color-text))]'
                      : 'text-[rgb(var(--color-text-secondary))]'
                  }`}
                >
                  {s.title}
                </span>
              )}
              {index < STEPS.length - 1 && (
                <div
                  className={`mx-2 h-0.5 w-8 sm:w-12 ${
                    s.id < step ? 'bg-primary-500' : 'bg-secondary-200 dark:bg-secondary-700'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        {lastSavedAt && (
          <p className="mt-2 text-sm text-[rgb(var(--color-text-secondary))]">
            Черновик сохранён в {lastSavedAt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>

      <Card className="mb-6">{renderStep()}</Card>

      {step === 5 && createDefect.isError && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-danger-200 bg-danger-50 p-4 dark:border-danger-800 dark:bg-danger-900/20">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-danger-600" />
          <p className="text-danger-600">
            {(createDefect.error as { message?: string; response?: { data?: { detail?: string } } })?.message ??
              (createDefect.error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
              'Ошибка при создании дефекта'}
          </p>
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={step === 1}
          className="w-full justify-center sm:w-auto"
        >
          <ChevronLeft className="mr-2 h-4 w-4" />
          Назад
        </Button>

        {step < 5 ? (
          <div className="flex w-full flex-col items-stretch sm:w-auto sm:items-end">
            <Button onClick={handleNext} disabled={!canGoNext()} className="w-full justify-center sm:w-auto">
              Далее
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
            {!canGoNext() && (
              <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">
                {getDisabledReason()}
              </p>
            )}
          </div>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={createDefect.isPending}
            data-testid="defect-save"
            className="w-full justify-center sm:w-auto"
          >
            {createDefect.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Создать дефект
          </Button>
        )}
      </div>

      <Modal
        isOpen={showDraftRecoveryModal}
        onClose={discardDraftAndStartNew}
        title="Восстановление черновика"
        closeOnOverlayClick={false}
        showCloseButton={false}
      >
        <p className="mb-4 text-[rgb(var(--color-text))]">
          Найден несохранённый черновик от{' '}
          {draftSavedAt
            ? new Date(draftSavedAt).toLocaleString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'неизвестной даты'}
          . Продолжить?
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={discardDraftAndStartNew}>
            Начать заново
          </Button>
          <Button onClick={loadDraftFromStorage}>Продолжить</Button>
        </div>
      </Modal>
    </div>
  );
}
