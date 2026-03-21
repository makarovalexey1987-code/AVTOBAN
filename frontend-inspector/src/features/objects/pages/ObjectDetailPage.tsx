import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Archive,
  RotateCcw,
  Download,
  MapPin,
  Calendar,
  User,
  Building2,
  FileText,
  AlertTriangle,
  History,
  Plus,
} from 'lucide-react';
import { Button, Badge, Card, CardContent, Spinner, Modal } from '@/shared/ui';
import { formatDate, formatDateTime } from '@/shared/lib/formatters';
import { useObject, useArchiveObject, useRestoreObject } from '../hooks';
import {
  ObjectPassport,
  ContractorsList,
  ObligationPeriods,
  ObjectChangeLog,
} from '../components';
import { objectsApi } from '../api';

type TabId = 'info' | 'contractors' | 'defects' | 'history';

export function ObjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>('info');
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [objectDefects, setObjectDefects] = useState<Array<{
    id?: string;
    code: string;
    title: string;
    detected_at: string;
    resolution_deadline?: string | null;
    outcome?: string | null;
  }>>([]);
  const [isDefectsLoading, setIsDefectsLoading] = useState(false);

  const objectId = id ? Number(id) : undefined;
  const { data: object, isLoading, error } = useObject(objectId);
  const archiveObject = useArchiveObject();
  const restoreObject = useRestoreObject();

  useEffect(() => {
    if (!objectId || activeTab !== 'defects') return;
    let cancelled = false;
    setIsDefectsLoading(true);
    objectsApi
      .getObjectDefects(objectId)
      .then((response) => {
        if (cancelled) return;
        const items = Array.isArray(response) ? response : [];
        setObjectDefects(items);
      })
      .catch(() => {
        if (!cancelled) {
          setObjectDefects([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsDefectsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [objectId, activeTab]);

  const handleArchive = () => {
    if (!objectId) return;
    archiveObject.mutate(objectId, {
      onSuccess: () => setIsArchiveModalOpen(false),
    });
  };

  const handleRestore = () => {
    if (!objectId) return;
    restoreObject.mutate(objectId);
  };

  const handleExport = async (format: 'pdf' | 'xlsx') => {
    if (!objectId) return;
    try {
      const blob = await objectsApi.exportObject(objectId, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `object-${objectId}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    }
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

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'info', label: 'Информация', icon: <FileText className="h-4 w-4" /> },
    { id: 'contractors', label: 'Подрядчики', icon: <Building2 className="h-4 w-4" /> },
    { id: 'defects', label: 'Дефекты', icon: <AlertTriangle className="h-4 w-4" /> },
    { id: 'history', label: 'История', icon: <History className="h-4 w-4" /> },
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <button
          onClick={() => navigate('/objects')}
          className="flex items-center gap-2 text-sm text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))] mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад к списку
        </button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h1 className="text-2xl font-bold text-[rgb(var(--color-text))]">{object.name}</h1>
              <Badge variant={object.is_active ? 'success' : 'secondary'}>
                {object.is_active ? 'Активен' : 'В архиве'}
              </Badge>
              {object.warranty_end_date && new Date(object.warranty_end_date) >= new Date() && (
                <Badge variant="success" className="bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300">
                  Гарантийный
                </Badge>
              )}
              {object.warranty_end_date &&
                new Date(object.warranty_end_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) &&
                new Date(object.warranty_end_date) >= new Date() && (
                  <Badge variant="default" className="bg-warning-100 text-warning-700 dark:bg-warning-900 dark:text-warning-300">
                    Срочно
                  </Badge>
                )}
            </div>
            <p className="text-sm text-[rgb(var(--color-text-secondary))]">
              {object.code} | {object.object_type.name}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to={`/defects/new?object=${object.id}`}>
              <Button leftIcon={<Plus className="h-4 w-4" />} data-testid="object-create-defect-btn">
                Создать дефект
              </Button>
            </Link>
            <Link to={`/objects/${object.id}/edit`}>
              <Button variant="secondary" leftIcon={<Edit className="h-4 w-4" />} data-testid="object-edit-btn">
                Редактировать
              </Button>
            </Link>
            {object.is_active ? (
              <Button
                variant="secondary"
                leftIcon={<Archive className="h-4 w-4" />}
                onClick={() => setIsArchiveModalOpen(true)}
              >
                В архив
              </Button>
            ) : (
              <Button
                variant="secondary"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={handleRestore}
                isLoading={restoreObject.isPending}
              >
                Восстановить
              </Button>
            )}
            <div className="relative group">
              <Button variant="secondary" leftIcon={<Download className="h-4 w-4" />}>
                Экспорт
              </Button>
              <div className="absolute right-0 top-full mt-1 hidden group-hover:block z-10">
                <div className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] shadow-lg py-1">
                  <button
                    onClick={() => handleExport('pdf')}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-[rgb(var(--color-bg-secondary))]"
                  >
                    PDF
                  </button>
                  <button
                    onClick={() => handleExport('xlsx')}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-[rgb(var(--color-bg-secondary))]"
                  >
                    Excel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[rgb(var(--color-text-secondary))] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[rgb(var(--color-text-secondary))]">Адрес</p>
                <p className="text-sm font-medium text-[rgb(var(--color-text))]">
                  {object.address}
                </p>
              </div>
            </div>

            {object.responsible_user && (
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-[rgb(var(--color-text-secondary))] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">Ответственный</p>
                  <p className="text-sm font-medium text-[rgb(var(--color-text))]">
                    {object.responsible_user.fullName}
                  </p>
                </div>
              </div>
            )}

            {object.warranty_end_date && (
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-[rgb(var(--color-text-secondary))] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))]">Гарантия до</p>
                  <p className="text-sm font-medium text-[rgb(var(--color-text))]">
                    {formatDate(object.warranty_end_date)}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-[rgb(var(--color-text-secondary))] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[rgb(var(--color-text-secondary))]">Подрядчики</p>
                <p className="text-sm font-medium text-[rgb(var(--color-text))]">
                  {object.contractors?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mb-6 border-b border-[rgb(var(--color-border))]">
        <nav className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div>
        {activeTab === 'info' && (
          <div className="space-y-6">
            {object.description && (
              <Card>
                <CardContent>
                  <h3 className="text-lg font-semibold text-[rgb(var(--color-text))] mb-2">
                    Описание
                  </h3>
                  <p className="text-sm text-[rgb(var(--color-text-secondary))] whitespace-pre-wrap">
                    {object.description}
                  </p>
                </CardContent>
              </Card>
            )}

            <ObjectPassport data={object.passport_data} />
            <ObligationPeriods object={object} />

            <Card>
              <CardContent>
                <h3 className="text-lg font-semibold text-[rgb(var(--color-text))] mb-4">
                  Системная информация
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">Создан</p>
                    <p className="text-sm font-medium text-[rgb(var(--color-text))]">
                      {formatDateTime(object.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-[rgb(var(--color-text-secondary))]">Обновлен</p>
                    <p className="text-sm font-medium text-[rgb(var(--color-text))]">
                      {formatDateTime(object.updated_at)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'contractors' && <ContractorsList objectId={object.id} />}

        {activeTab === 'defects' && (
          <Card>
            <CardContent>
              {isDefectsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Spinner />
                </div>
              ) : objectDefects.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <AlertTriangle className="h-12 w-12 text-[rgb(var(--color-text-secondary))] mb-4" />
                  <p className="text-[rgb(var(--color-text-secondary))]">По объекту нет дефектов</p>
                </div>
              ) : (
                <div className="space-y-3 py-2">
                  {objectDefects.map((defect) => (
                    <Link
                      key={defect.id || defect.code}
                      to={defect.id ? `/defects/${defect.id}` : '/defects'}
                      className="block rounded-lg border border-[rgb(var(--color-border))] p-3 transition-colors hover:bg-[rgb(var(--color-bg-secondary))]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-[rgb(var(--color-text))]">
                            {defect.code} - {defect.title}
                          </p>
                          <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                            Обнаружен: {formatDate(defect.detected_at)}
                            {defect.resolution_deadline
                              ? ` | Срок: ${formatDate(defect.resolution_deadline)}`
                              : ''}
                          </p>
                        </div>
                        {defect.outcome && (
                          <Badge variant="secondary" className="shrink-0">
                            {defect.outcome}
                          </Badge>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'history' && <ObjectChangeLog objectId={object.id} />}
      </div>

      <Modal
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
        title="Архивирование объекта"
      >
        <p className="text-[rgb(var(--color-text-secondary))] mb-6">
          Вы уверены, что хотите перенести объект "{object.name}" в архив? Объект можно будет
          восстановить позже.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setIsArchiveModalOpen(false)}>
            Отмена
          </Button>
          <Button variant="danger" onClick={handleArchive} isLoading={archiveObject.isPending}>
            В архив
          </Button>
        </div>
      </Modal>
    </div>
  );
}
