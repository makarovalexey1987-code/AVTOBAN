import type { User } from '@/shared/types/user';

export interface ObjectSummary {
  id: number;
  name: string;
  address: string;
}

export interface Contractor {
  id: number;
  name: string;
  contact_info?: string;
}

export interface DefectStatus {
  id: number;
  name: string;
  code: string;
  color: string;
}

export interface DefectSummary {
  id: string | number;
  code: string;
  title: string;
  status: DefectStatus;
}

export interface InspectionStatus {
  id: number;
  name: string;
  code: string;
  color: string;
}

export type InspectionType = 'PLANNED' | 'WARRANTY' | 'CONTROL';

export type ParticipantRole = 'ORGANIZER' | 'INSPECTOR' | 'CONTRACTOR_REP' | 'OBSERVER';

export type ConfirmationStatus = 'PENDING' | 'CONFIRMED' | 'DECLINED';

export interface InspectionParticipant {
  id: number;
  user?: User;
  contractor?: Contractor;
  role: ParticipantRole;
  invited_at: string;
  invitation_deadline?: string;
  confirmed_at?: string;
  confirmation_status: ConfirmationStatus;
  attended?: boolean;
  notes?: string;
}

export interface InspectionDefect {
  id: number;
  defect: DefectSummary;
  added_at: string;
  status_before?: DefectStatus;
  status_after?: DefectStatus;
  notes?: string;
}

export type MediaFileType = 'IMAGE' | 'VIDEO' | 'DOCUMENT';

/** Хранилище файла (локально, S3 и т.д.) — значение приходит с бэкенда */
export type InspectionMediaStorage = string;

export interface InspectionMediaBase {
  id: string;
  file: string;
  file_type: MediaFileType;
  file_size?: number;
  file_type_display?: string;
  thumbnail?: string | null;
  description?: string;
  uploaded_at: string;
  storage: InspectionMediaStorage;
}

/** Медиа, загруженное в карточку осмотра */
export interface InspectionMediaInspectionItem extends InspectionMediaBase {
  source: 'inspection';
}

/** Медиа, пришедшее из дефекта, привязанного к осмотру */
export interface InspectionMediaDefectItem extends InspectionMediaBase {
  source: 'defect';
  defect_id: string;
  defect_code?: string;
  defect_title?: string;
}

export type InspectionMediaItem = InspectionMediaInspectionItem | InspectionMediaDefectItem;

/** Ответ POST загрузки одного файла — всегда ветка `inspection` */
export type InspectionMediaUploadResponse = InspectionMediaInspectionItem;

/** @deprecated Используйте `InspectionMediaInspectionItem` или `InspectionMediaItem` */
export type InspectionMedia = InspectionMediaInspectionItem;

export interface InspectionAct {
  id: number;
  act_number: string;
  act_date: string;
  file: string;
  generated_at: string;
}

export interface Inspection {
  id: number;
  code: string;
  object: ObjectSummary;
  status: InspectionStatus;
  inspection_type: InspectionType;
  title: string;
  description?: string;
  planned_date: string;
  planned_time?: string;
  actual_start?: string;
  actual_end?: string;
  location?: string;
  created_by: User;
  completed_by?: User;
  result_summary?: string;
  participants: InspectionParticipant[];
  defects: InspectionDefect[];
  /** Суммарное число медиа (осмотр + дефекты) — из GET /inspections/:id/ */
  media_count?: number;
  /** Вложенный список медиа в детальном ответе может отсутствовать; для списка используйте getInspectionMedia */
  media?: InspectionMediaItem[];
  act?: InspectionAct;
  created_at: string;
  updated_at: string;
}

export interface InspectionFilters {
  search?: string;
  object?: number;
  status?: number;
  planned_date_from?: string;
  planned_date_to?: string;
  participant?: number;
  /** Сортировка, например: "-planned_date", "code" */
  ordering?: string;
  /** Исключить завершённые осмотры по умолчанию */
  exclude_completed?: boolean;
}

export interface RoadAddress {
  road_name: string;
  km: number;
  picket?: number;
  direction?: string;
}

export interface CreateInspectionData {
  object_id: number;
  inspection_type?: InspectionType;
  title: string;
  description?: string;
  planned_date: string;
  planned_time?: string;
  location?: string;
  road_address: RoadAddress;
}

export interface UpdateInspectionData {
  inspection_type?: InspectionType;
  title?: string;
  description?: string;
  planned_date?: string;
  planned_time?: string;
  location?: string;
}

export interface InviteParticipantData {
  user_id?: number;
  contractor_id?: number;
  role: ParticipantRole;
  invitation_deadline?: string;
  notes?: string;
}

/** Формат ответа API (бэкенд использует page-based пагинацию) */
export interface PaginatedResponse<T> {
  results: T[];
  /** URL следующей страницы (page-based) или cursor для cursor-based */
  next?: string | null;
  previous?: string | null;
  count?: number;
  /** Совместимость с cursor-based (не используется бэкендом) */
  next_cursor?: string;
  previous_cursor?: string;
}

export interface InspectionTimelineEvent {
  id: number;
  event_type: 'CREATED' | 'INVITED' | 'CONFIRMED' | 'DECLINED' | 'STARTED' | 'COMPLETED' | 'CANCELLED';
  description: string;
  user?: User;
  created_at: string;
}
