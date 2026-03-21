from typing import Optional, Dict, Any, List
from datetime import date, timedelta
from django.db import transaction
from django.db.models import Q
from django.core.exceptions import ValidationError
from django.utils import timezone

from .models import (
    Defect,
    DefectStatus,
    DefectCategory,
    DefectCriticality,
    DefectTemplate,
    DefectGroup,
    DefectMedia,
    StatusTransition,
)
from apps.objects.repositories import ObjectContractorRepository
from apps.users.services import UserService
from .repositories import (
    DefectRepository,
    DefectStatusRepository,
    StatusTransitionRepository,
    StatusHistoryRepository,
    DefectRouteRepository,
    DefectMediaRepository,
    DefectGroupRepository,
    DefectTemplateRepository,
)


class DefectService:
    def __init__(self):
        self.repository = DefectRepository()
        self.status_repository = DefectStatusRepository()
        self.transition_repository = StatusTransitionRepository()
        self.history_repository = StatusHistoryRepository()
        self.route_repository = DefectRouteRepository()
        self.media_repository = DefectMediaRepository()
        self.group_repository = DefectGroupRepository()
        self.template_repository = DefectTemplateRepository()

    def _ensure_dispute_resolve_transitions(self) -> None:
        """
        Гарантирует переходы из IN_DISPUTE при resolve_dispute.
        Без строки в status_transitions change_status выдаёт «переход не разрешён».
        """
        in_dispute = DefectStatus.objects.filter(code='IN_DISPUTE').first()
        rejected = DefectStatus.objects.filter(code='REJECTED').first()
        in_progress = DefectStatus.objects.filter(code='IN_PROGRESS').first()
        for fr, to in ((in_dispute, rejected), (in_dispute, in_progress)):
            if not fr or not to:
                continue
            StatusTransition.objects.update_or_create(
                from_status=fr,
                to_status=to,
                defaults={
                    'allowed_roles': ['ADMIN', 'INSPECTOR', 'CONTROLLER'],
                    'requires_comment': True,
                    'is_active': True,
                },
            )

    @transaction.atomic
    def create(self, data: Dict[str, Any], user) -> Defect:
        code = self.repository.get_next_code()

        initial_status = self.status_repository.get_initial()
        if not initial_status:
            raise ValidationError('Начальный статус не настроен')

        defect = Defect.objects.create(
            code=code,
            status=initial_status,
            created_by=user,
            **data
        )

        self._assert_no_repeated_warranty_defect(defect)

        if not defect.assigned_contractor_id:
            contractor = self._resolve_contractor_from_matrix(defect)
            if contractor:
                defect.assigned_contractor = contractor
                defect.save(update_fields=['assigned_contractor', 'updated_at'])

        self.calculate_deadlines(defect)
        defect.save()

        self.history_repository.create(
            defect=defect,
            from_status=None,
            to_status=initial_status,
            user=user,
            comment='Создание дефекта'
        )

        if defect.response_deadline or defect.resolution_deadline:
            from apps.notifications.services import ReminderService
            ReminderService().schedule_reminders_for_defect(defect)

        return defect

    @transaction.atomic
    def create_from_copy(self, defect_id, user) -> Defect:
        source = self.repository.get_by_id(defect_id)
        if not source:
            raise ValidationError('Исходный дефект не найден')

        code = self.repository.get_next_code()
        initial_status = self.status_repository.get_initial()
        if not initial_status:
            raise ValidationError('Начальный статус не настроен')

        defect = Defect.objects.create(
            code=code,
            object=source.object,
            category=source.category,
            criticality=source.criticality,
            status=initial_status,
            title=source.title,
            description=source.description,
            location=source.location,
            road_address=source.road_address or {},
            process_type=source.process_type,
            detected_at=date.today(),
            created_by=user,
            source_defect=source
        )

        self._assert_no_repeated_warranty_defect(defect)

        if not defect.assigned_contractor_id:
            contractor = self._resolve_contractor_from_matrix(defect)
            if contractor:
                defect.assigned_contractor = contractor
                defect.save(update_fields=['assigned_contractor', 'updated_at'])

        self.calculate_deadlines(defect)
        defect.save()

        self.history_repository.create(
            defect=defect,
            from_status=None,
            to_status=initial_status,
            user=user,
            comment=f'Создано копированием из {source.code}'
        )

        if defect.response_deadline or defect.resolution_deadline:
            from apps.notifications.services import ReminderService
            ReminderService().schedule_reminders_for_defect(defect)

        return defect

    @transaction.atomic
    def create_from_template(self, template_id, data: Dict[str, Any], user) -> Defect:
        template = self.template_repository.get_by_id(template_id)
        if not template:
            raise ValidationError('Шаблон не найден')

        code = self.repository.get_next_code()
        initial_status = self.status_repository.get_initial()
        if not initial_status:
            raise ValidationError('Начальный статус не настроен')

        defect_data = {
            'code': code,
            'status': initial_status,
            'title': template.title,
            'description': template.description,
            'created_by': user,
            'detected_at': data.get('detected_at', date.today()),
            'object': data['object'],
            'location': data.get('location', ''),
            'road_address': data.get('road_address', {}),
            'process_type': data.get('process_type', Defect.ProcessType.STANDARD),
        }

        if template.category:
            defect_data['category'] = template.category
        elif 'category' in data:
            defect_data['category'] = data['category']

        if template.criticality:
            defect_data['criticality'] = template.criticality
        elif 'criticality' in data:
            defect_data['criticality'] = data['criticality']

        defect = Defect.objects.create(**defect_data)

        self._assert_no_repeated_warranty_defect(defect)

        if not defect.assigned_contractor_id:
            contractor = self._resolve_contractor_from_matrix(defect)
            if contractor:
                defect.assigned_contractor = contractor
                defect.save(update_fields=['assigned_contractor', 'updated_at'])

        self.calculate_deadlines(defect)
        defect.save()

        self.history_repository.create(
            defect=defect,
            from_status=None,
            to_status=initial_status,
            user=user,
            comment=f'Создано из шаблона "{template.name}"'
        )

        if defect.response_deadline or defect.resolution_deadline:
            from apps.notifications.services import ReminderService
            ReminderService().schedule_reminders_for_defect(defect)

        return defect

    def check_duplicates(self, object_id, category_id, location: str) -> List[Defect]:
        return list(self.repository.check_duplicates(object_id, category_id, location))

    @transaction.atomic
    def change_status(
        self,
        defect: Defect,
        new_status: DefectStatus,
        user,
        comment: str = ''
    ) -> Defect:
        old_status = defect.status

        if old_status.id == new_status.id:
            raise ValidationError('Дефект уже в этом статусе')

        transition = self.transition_repository.get_transition(old_status, new_status)
        if not transition:
            raise ValidationError(
                f'Переход из статуса "{old_status.name}" в "{new_status.name}" не разрешен'
            )

        user_roles = UserService.get_user_roles(user) if user else []
        if transition.allowed_roles and not any(role in transition.allowed_roles for role in user_roles):
            raise ValidationError('У вас нет прав для выполнения этого перехода')

        if transition.requires_comment and not comment:
            raise ValidationError('Для данного перехода требуется комментарий')

        defect.status = new_status
        defect.save(update_fields=['status', 'updated_at'])

        self.history_repository.create(
            defect=defect,
            from_status=old_status,
            to_status=new_status,
            user=user,
            comment=comment
        )

        return defect

    @transaction.atomic
    def assign_contractor(self, defect: Defect, contractor, user) -> Defect:
        defect.assigned_contractor = contractor
        defect.save(update_fields=['assigned_contractor', 'updated_at'])

        self._notify_contractor_assignment(defect, contractor, user)

        assigned_status = self.status_repository.get_by_code('ASSIGNED')
        if assigned_status and defect.status.is_initial:
            self.change_status(
                defect,
                assigned_status,
                user,
                f'Назначен подрядчик: {contractor.name}'
            )

        if defect.response_deadline or defect.resolution_deadline:
            from apps.notifications.services import ReminderService
            ReminderService().reschedule_defect_reminders(defect)

        return defect

    def _notify_contractor_assignment(self, defect: Defect, contractor, assigned_by) -> None:
        from apps.notifications.services import NotificationService, get_contractor_recipients

        service = NotificationService()
        context = {
            'defect_code': defect.code,
            'assigned_by': assigned_by.get_full_name() or assigned_by.email,
            'defect_title': defect.title,
            'contractor_name': contractor.name,
            'object_name': defect.object.name if defect.object else '',
        }

        recipients = []
        seen_user_ids = set()

        for recipient in get_contractor_recipients(contractor):
            if recipient.id in seen_user_ids:
                continue
            recipients.append(recipient)
            seen_user_ids.add(recipient.id)

        for recipient in [defect.created_by, getattr(defect.object, 'responsible_user', None)]:
            if not recipient or not recipient.is_active or recipient.id in seen_user_ids:
                continue
            recipients.append(recipient)
            seen_user_ids.add(recipient.id)

        for recipient in recipients:
            service.send(
                recipient=recipient,
                notification_type_code='DEFECT_ASSIGNED',
                context=context,
                related_object=defect,
            )

    @transaction.atomic
    def accept_work(self, defect: Defect, user) -> Defect:
        in_progress_status = self.status_repository.get_by_code('IN_PROGRESS')
        if not in_progress_status:
            raise ValidationError('Статус "В работе" не настроен')

        return self.change_status(
            defect,
            in_progress_status,
            user,
            'Принято в работу'
        )

    @transaction.atomic
    def initiate_dispute(self, defect: Defect, user, reason: str) -> Defect:
        dispute_status = self.status_repository.get_by_code('IN_DISPUTE')
        if not dispute_status:
            raise ValidationError('Статус "В споре" не настроен')

        if not reason:
            raise ValidationError('Укажите причину спора')

        defect.dispute_reason_text = reason.strip()
        defect.dispute_initiated_at = timezone.now()
        defect.dispute_initiated_by = user
        defect.dispute_resolved_at = None
        defect.dispute_resolved_by = None
        defect.dispute_resolution_comment = ''
        defect.save(
            update_fields=[
                'dispute_reason_text',
                'dispute_initiated_at',
                'dispute_initiated_by',
                'dispute_resolved_at',
                'dispute_resolved_by',
                'dispute_resolution_comment',
                'updated_at',
            ]
        )

        defect = self.change_status(
            defect,
            dispute_status,
            user,
            f'Инициирован спор: {reason}'
        )
        self._notify_dispute_opened(defect)
        return defect

    @transaction.atomic
    def resolve_dispute(
        self,
        defect: Defect,
        user,
        outcome: str,
        resolution: str,
    ) -> Defect:
        """
        Рассмотрение спора в рамках дефекта (куратор / инспектор / админ).
        outcome: 'return_to_work' -> IN_PROGRESS, 'reject' -> REJECTED
        """
        if not defect.status or defect.status.code != 'IN_DISPUTE':
            raise ValidationError('Спор можно рассмотреть только для дефекта в статусе «В споре»')

        if not resolution or not str(resolution).strip():
            raise ValidationError('Укажите решение по спору')

        if outcome == 'return_to_work':
            target = self.status_repository.get_by_code('IN_PROGRESS')
            if not target:
                raise ValidationError('Статус "В работе" не настроен')
            comment = f'Решение по спору (возврат в работу): {resolution.strip()}'
        elif outcome == 'reject':
            target = self.status_repository.get_by_code('REJECTED')
            if not target:
                raise ValidationError('Статус "Отклонен" не настроен')
            comment = f'Решение по спору (отклонение дефекта): {resolution.strip()}'
        else:
            raise ValidationError('Недопустимый исход спора')

        self._ensure_dispute_resolve_transitions()

        defect.dispute_resolved_at = timezone.now()
        defect.dispute_resolved_by = user
        defect.dispute_resolution_comment = resolution.strip()
        defect.save(
            update_fields=[
                'dispute_resolved_at',
                'dispute_resolved_by',
                'dispute_resolution_comment',
                'updated_at',
            ]
        )

        defect = self.change_status(defect, target, user, comment)
        self._notify_dispute_resolved(defect, resolution.strip())
        return defect

    def _notify_dispute_opened(self, defect: Defect) -> None:
        from apps.notifications.services import NotificationService
        from apps.users.models import Role
        from django.contrib.auth import get_user_model

        User = get_user_model()
        service = NotificationService()
        context = {
            'dispute_code': defect.code,
            'defect_code': defect.code,
            'reason': (defect.dispute_reason_text or '')[:500],
            'description': (defect.dispute_reason_text or '')[:200],
            'initiated_by': (
                defect.dispute_initiated_by.get_full_name()
                if defect.dispute_initiated_by
                else ''
            )
            or (defect.dispute_initiated_by.email if defect.dispute_initiated_by else ''),
            'contractor_name': defect.assigned_contractor.name if defect.assigned_contractor else '',
        }
        controllers = User.objects.filter(
            user_roles__role__name=Role.RoleName.CONTROLLER
        ).distinct()
        for controller in controllers:
            service.send(
                recipient=controller,
                notification_type_code='DISPUTE_CREATED',
                context=context,
                related_object=defect,
            )
        if defect.created_by_id:
            service.send(
                recipient=defect.created_by,
                notification_type_code='DISPUTE_CREATED',
                context=context,
                related_object=defect,
            )
        if defect.assigned_contractor_id:
            from apps.notifications.services import get_contractor_recipients

            for u in get_contractor_recipients(defect.assigned_contractor):
                service.send(
                    recipient=u,
                    notification_type_code='DISPUTE_CREATED',
                    context=context,
                    related_object=defect,
                )

    def _notify_dispute_resolved(self, defect: Defect, resolution: str) -> None:
        from apps.notifications.services import NotificationService
        from apps.notifications.services import get_contractor_recipients

        service = NotificationService()
        context = {
            'dispute_code': defect.code,
            'defect_code': defect.code,
            'old_status': 'В споре',
            'new_status': defect.status.name if defect.status else '',
            'resolution': resolution,
        }
        if defect.dispute_initiated_by_id:
            service.send(
                recipient=defect.dispute_initiated_by,
                notification_type_code='DISPUTE_STATUS_CHANGED',
                context=context,
                related_object=defect,
            )
        if defect.created_by_id and defect.created_by_id != defect.dispute_initiated_by_id:
            service.send(
                recipient=defect.created_by,
                notification_type_code='DISPUTE_STATUS_CHANGED',
                context=context,
                related_object=defect,
            )
        if defect.assigned_contractor_id:
            for u in get_contractor_recipients(defect.assigned_contractor):
                service.send(
                    recipient=u,
                    notification_type_code='DISPUTE_STATUS_CHANGED',
                    context=context,
                    related_object=defect,
                )

    def _validate_evidence_for_closure(self, defect: Defect, comment: str) -> None:
        """Проверка доказательной базы перед закрытием или переводом на проверку."""
        media_count = defect.media.count()
        if media_count == 0:
            raise ValidationError(
                'Для закрытия необходимо приложить хотя бы одно доказательство (фото/видео/документ)'
            )
        comment_ok = (comment or '').strip()
        if not comment_ok:
            last_on_review = self.history_repository.get_last_transition_to_status(
                defect, 'ON_REVIEW'
            )
            if not last_on_review or not (last_on_review.comment or '').strip():
                raise ValidationError(
                    'Для закрытия необходимо указать комментарий или использовать комментарий '
                    'из перехода дефекта на проверку'
                )

    def _validate_evidence_for_review(self, defect: Defect, comment: str) -> None:
        """Проверка доказательной базы перед переводом подрядчиком на проверку (ON_REVIEW)."""
        errors = []
        if defect.media.count() == 0:
            errors.append('хотя бы одно доказательство (фото/видео/документ)')
        if not (comment or '').strip():
            errors.append('комментарий')
        if errors:
            raise ValidationError(
                'Для перевода на проверку необходимо приложить: ' + ' и '.join(errors) + '.'
            )

    @transaction.atomic
    def submit_resolution(self, defect: Defect, user, comment: str = '') -> Defect:
        on_review_status = self.status_repository.get_by_code('ON_REVIEW')
        if not on_review_status:
            raise ValidationError('Статус "На проверке" не настроен')

        self._validate_evidence_for_review(defect, comment)

        return self.change_status(
            defect,
            on_review_status,
            user,
            comment or 'Заявлено об устранении'
        )

    @transaction.atomic
    def confirm_closure(self, defect: Defect, user, comment: str = '') -> Defect:
        closed_status = self.status_repository.get_by_code('CLOSED')
        if not closed_status:
            raise ValidationError('Статус "Закрыт" не настроен')

        self._validate_evidence_for_closure(defect, comment)

        defect.closure_initiator = Defect.ClosureInitiator.INSPECTOR
        defect.closed_at = timezone.now()
        defect.closed_by = user
        defect.save(update_fields=['closure_initiator', 'closed_at', 'closed_by', 'updated_at'])

        return self.change_status(
            defect,
            closed_status,
            user,
            comment or 'Устранение подтверждено'
        )

    @transaction.atomic
    def reject_closure(self, defect: Defect, user, comment: str) -> Defect:
        in_progress_status = self.status_repository.get_by_code('IN_PROGRESS')
        if not in_progress_status:
            raise ValidationError('Статус "В работе" не настроен')

        if not comment:
            raise ValidationError('Укажите причину отклонения')

        return self.change_status(
            defect,
            in_progress_status,
            user,
            f'Устранение отклонено: {comment}'
        )

    @transaction.atomic
    def group_defects(self, defect_ids: List, name: str, user) -> DefectGroup:
        defects = Defect.objects.filter(id__in=defect_ids, is_deleted=False)
        if defects.count() != len(defect_ids):
            raise ValidationError('Некоторые дефекты не найдены')

        return self.group_repository.create(name, defect_ids, user)

    def _resolve_contractor_from_matrix(self, defect: Defect):
        """Автопривязка подрядчика по матрице ответственности (object + work_type + road_zone)."""
        if not defect.object or not defect.category:
            return None
        work_type = getattr(defect.category, 'work_type', '') or ''
        road_zone = (defect.location or '').strip()
        return ObjectContractorRepository.resolve_contractor_from_matrix(
            defect.object, work_type, road_zone
        )

    def _is_warranty_defect(self, defect: Defect) -> bool:
        """Проверка, входит ли дефект в гарантийный контур (объект в гарантийном периоде)."""
        if not defect.object:
            return False
        obj = defect.object
        if not obj.warranty_start_date or not obj.warranty_end_date:
            return False
        d = defect.detected_at or date.today()
        return obj.warranty_start_date <= d <= obj.warranty_end_date

    def _normalize_road_address(self, road_address: Dict[str, Any]) -> Dict[str, str]:
        raw = road_address or {}
        return {
            'road_name': str(raw.get('road_name', '')).strip().lower(),
            'km': str(raw.get('km', '')).strip(),
            'picket': str(raw.get('picket', '')).strip(),
            'direction': str(raw.get('direction', '')).strip().lower(),
        }

    def _assert_no_repeated_warranty_defect(self, defect: Defect) -> None:
        """
        Блокирует создание повторного гарантийного дефекта
        по тому же участку дороги, категории и объекту, если есть незакрытый случай.
        """
        if defect.process_type != Defect.ProcessType.WARRANTY:
            return
        if not defect.object_id or not defect.category_id:
            return

        normalized_new = self._normalize_road_address(defect.road_address or {})
        if not normalized_new['road_name'] or not normalized_new['km']:
            return

        raw_km = normalized_new['km']
        km_candidates = {raw_km}
        try:
            km_float = float(raw_km)
            km_candidates.add(str(km_float))
            if km_float.is_integer():
                km_candidates.add(str(int(km_float)))
        except (TypeError, ValueError):
            pass

        km_q = Q()
        for km in km_candidates:
            km_q |= Q(road_address__km=km)

        candidates = Defect.objects.filter(
            is_deleted=False,
            process_type=Defect.ProcessType.WARRANTY,
            object_id=defect.object_id,
            category_id=defect.category_id,
            status__is_final=False,
            road_address__road_name__iexact=normalized_new['road_name'],
        ).filter(km_q).exclude(id=defect.id)

        for existing in candidates:
            normalized_existing = self._normalize_road_address(existing.road_address or {})
            if (
                normalized_existing['road_name'] == normalized_new['road_name']
                and normalized_existing['km'] in km_candidates
                and normalized_existing['picket'] == normalized_new['picket']
                and normalized_existing['direction'] == normalized_new['direction']
            ):
                raise ValidationError(
                    f'Повторный гарантийный дефект по этому участку уже открыт: {existing.code}'
                )

    def calculate_deadlines(self, defect: Defect) -> None:
        if not defect.criticality:
            return

        base_date = defect.detected_at or date.today()
        response_days = defect.criticality.response_days
        resolution_days = defect.criticality.resolution_days

        if self._is_warranty_defect(defect):
            try:
                config = getattr(defect.criticality, 'deadline_config', None)
                if config:
                    if config.warranty_response_days is not None:
                        response_days = config.warranty_response_days
                    if config.warranty_resolution_days is not None:
                        resolution_days = config.warranty_resolution_days
            except Exception:
                pass

        if response_days:
            defect.response_deadline = base_date + timedelta(days=response_days)

        if resolution_days:
            defect.resolution_deadline = base_date + timedelta(days=resolution_days)

    @transaction.atomic
    def update(self, defect: Defect, data: Dict[str, Any], user) -> Defect:
        for field, value in data.items():
            if hasattr(defect, field) and field not in ['id', 'code', 'created_by', 'created_at']:
                setattr(defect, field, value)

        if 'criticality' in data:
            self.calculate_deadlines(defect)

        self._assert_no_repeated_warranty_defect(defect)

        defect.save()

        if 'criticality' in data or 'response_deadline' in data or 'resolution_deadline' in data:
            from apps.notifications.services import ReminderService
            ReminderService().reschedule_defect_reminders(defect)

        return defect

    @transaction.atomic
    def soft_delete(self, defect: Defect, user) -> Defect:
        defect.soft_delete()
        from apps.analytics.cache import CacheService
        CacheService.invalidate_analytics()
        return defect

    @transaction.atomic
    def add_media(
        self,
        defect: Defect,
        file,
        file_type: str,
        user
    ) -> DefectMedia:
        file_size = file.size if hasattr(file, 'size') else 0
        return self.media_repository.create(
            defect=defect,
            file=file,
            file_type=file_type,
            file_size=file_size,
            user=user
        )

    @transaction.atomic
    def assign_route(self, defect: Defect, responsible_user, assigned_by) -> None:
        self.route_repository.create(
            defect=defect,
            responsible_user=responsible_user,
            assigned_by=assigned_by
        )


class DefectTemplateService:
    def __init__(self):
        self.repository = DefectTemplateRepository()

    @transaction.atomic
    def create(self, data: Dict[str, Any], user) -> DefectTemplate:
        return DefectTemplate.objects.create(
            created_by=user,
            **data
        )

    @transaction.atomic
    def update(self, template: DefectTemplate, data: Dict[str, Any]) -> DefectTemplate:
        for field, value in data.items():
            if hasattr(template, field):
                setattr(template, field, value)
        template.save()
        return template

    @transaction.atomic
    def deactivate(self, template: DefectTemplate) -> DefectTemplate:
        template.is_active = False
        template.save(update_fields=['is_active', 'updated_at'])
        return template
