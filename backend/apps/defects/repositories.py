from typing import Optional, List
from datetime import date
from django.db.models import QuerySet, Q
from django.utils import timezone

from .models import (
    Defect,
    DefectCategory,
    DefectCriticality,
    DefectStatus,
    StatusTransition,
    DefectMedia,
    DefectGroup,
    DefectTemplate,
    StatusHistory,
    DefectRoute,
)


class DefectCategoryRepository:
    @staticmethod
    def get_by_id(category_id) -> Optional[DefectCategory]:
        return DefectCategory.objects.filter(id=category_id).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[DefectCategory]:
        return DefectCategory.objects.filter(code=code).first()

    @staticmethod
    def get_active() -> QuerySet[DefectCategory]:
        return DefectCategory.objects.filter(is_active=True)

    @staticmethod
    def get_root_categories() -> QuerySet[DefectCategory]:
        return DefectCategory.objects.filter(parent__isnull=True, is_active=True)

    @staticmethod
    def get_children(category: DefectCategory) -> QuerySet[DefectCategory]:
        return DefectCategory.objects.filter(parent=category, is_active=True)


class DefectCriticalityRepository:
    @staticmethod
    def get_by_id(criticality_id) -> Optional[DefectCriticality]:
        return DefectCriticality.objects.filter(id=criticality_id).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[DefectCriticality]:
        return DefectCriticality.objects.filter(code=code).first()

    @staticmethod
    def get_active() -> QuerySet[DefectCriticality]:
        return DefectCriticality.objects.filter(is_active=True).order_by('level')


class DefectStatusRepository:
    @staticmethod
    def get_by_id(status_id) -> Optional[DefectStatus]:
        return DefectStatus.objects.filter(id=status_id).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[DefectStatus]:
        return DefectStatus.objects.filter(code=code).first()

    @staticmethod
    def get_active() -> QuerySet[DefectStatus]:
        return DefectStatus.objects.filter(is_active=True).order_by('order')

    @staticmethod
    def get_initial() -> Optional[DefectStatus]:
        return DefectStatus.objects.filter(is_initial=True, is_active=True).first()


class StatusTransitionRepository:
    @staticmethod
    def get_allowed_transitions(from_status: DefectStatus) -> QuerySet[StatusTransition]:
        return StatusTransition.objects.filter(
            from_status=from_status,
            is_active=True
        ).select_related('to_status')

    @staticmethod
    def get_transition(from_status: DefectStatus, to_status: DefectStatus) -> Optional[StatusTransition]:
        return StatusTransition.objects.filter(
            from_status=from_status,
            to_status=to_status,
            is_active=True
        ).first()

    @staticmethod
    def is_transition_allowed(from_status: DefectStatus, to_status: DefectStatus, user_roles: List[str]) -> bool:
        transition = StatusTransition.objects.filter(
            from_status=from_status,
            to_status=to_status,
            is_active=True
        ).first()

        if not transition:
            return False

        if not transition.allowed_roles:
            return True

        return any(role in transition.allowed_roles for role in user_roles)


class DefectRepository:
    @staticmethod
    def get_by_id(defect_id) -> Optional[Defect]:
        return Defect.objects.filter(
            id=defect_id,
            is_deleted=False
        ).select_related(
            'object', 'category', 'criticality', 'status',
            'assigned_contractor', 'created_by'
        ).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[Defect]:
        return Defect.objects.filter(
            code=code,
            is_deleted=False
        ).select_related(
            'object', 'category', 'criticality', 'status',
            'assigned_contractor', 'created_by'
        ).first()

    @staticmethod
    def get_list(filters: dict = None) -> QuerySet[Defect]:
        queryset = Defect.objects.filter(is_deleted=False).select_related(
            'object', 'category', 'criticality', 'status',
            'assigned_contractor', 'created_by'
        )

        if not filters:
            return queryset

        if filters.get('object'):
            queryset = queryset.filter(object_id=filters['object'])

        if filters.get('category'):
            queryset = queryset.filter(category_id=filters['category'])

        if filters.get('criticality'):
            queryset = queryset.filter(criticality_id=filters['criticality'])

        if filters.get('status'):
            queryset = queryset.filter(status_id=filters['status'])

        if filters.get('assigned_contractor'):
            queryset = queryset.filter(assigned_contractor_id=filters['assigned_contractor'])

        if filters.get('created_by'):
            queryset = queryset.filter(created_by_id=filters['created_by'])

        if filters.get('detected_at_from'):
            queryset = queryset.filter(detected_at__gte=filters['detected_at_from'])

        if filters.get('detected_at_to'):
            queryset = queryset.filter(detected_at__lte=filters['detected_at_to'])

        if filters.get('search'):
            search_term = filters['search']
            queryset = queryset.filter(
                Q(code__icontains=search_term) |
                Q(title__icontains=search_term) |
                Q(description__icontains=search_term) |
                Q(location__icontains=search_term)
            )

        return queryset

    @staticmethod
    def get_overdue() -> QuerySet[Defect]:
        today = date.today()
        return Defect.objects.filter(
            is_deleted=False,
            status__is_final=False
        ).filter(
            Q(response_deadline__lt=today) |
            Q(resolution_deadline__lt=today)
        ).select_related(
            'object', 'category', 'criticality', 'status',
            'assigned_contractor', 'created_by'
        )

    @staticmethod
    def get_awaiting_response() -> QuerySet[Defect]:
        return Defect.objects.filter(
            is_deleted=False,
            status__code='ASSIGNED',
            assigned_contractor__isnull=False
        ).select_related(
            'object', 'category', 'criticality', 'status',
            'assigned_contractor', 'created_by'
        )

    @staticmethod
    def get_by_contractor(contractor_id) -> QuerySet[Defect]:
        return Defect.objects.filter(
            is_deleted=False,
            assigned_contractor_id=contractor_id
        ).select_related(
            'object', 'category', 'criticality', 'status', 'created_by'
        )

    @staticmethod
    def get_by_object(object_id) -> QuerySet[Defect]:
        return Defect.objects.filter(
            is_deleted=False,
            object_id=object_id
        ).select_related(
            'category', 'criticality', 'status', 'assigned_contractor', 'created_by'
        )

    @staticmethod
    def get_next_code(prefix: str = 'DEF') -> str:
        today = timezone.now()
        year_month = today.strftime('%Y%m')
        prefix_pattern = f'{prefix}-{year_month}-'

        last_defect = Defect.objects.filter(
            code__startswith=prefix_pattern
        ).order_by('-code').first()

        if last_defect:
            try:
                last_number = int(last_defect.code.split('-')[-1])
                next_number = last_number + 1
            except (ValueError, IndexError):
                next_number = 1
        else:
            next_number = 1

        return f'{prefix_pattern}{next_number:05d}'

    @staticmethod
    def check_duplicates(object_id, category_id, location: str) -> QuerySet[Defect]:
        return Defect.objects.filter(
            is_deleted=False,
            object_id=object_id,
            category_id=category_id,
            location__icontains=location,
            status__is_final=False
        ).select_related('status', 'criticality')


class DefectMediaRepository:
    @staticmethod
    def get_by_defect(defect: Defect) -> QuerySet[DefectMedia]:
        return DefectMedia.objects.filter(defect=defect).select_related('uploaded_by')

    @staticmethod
    def create(defect: Defect, file, file_type: str, file_size: int, user) -> DefectMedia:
        return DefectMedia.objects.create(
            defect=defect,
            file=file,
            file_type=file_type,
            file_size=file_size,
            uploaded_by=user
        )


class DefectGroupRepository:
    @staticmethod
    def get_by_id(group_id) -> Optional[DefectGroup]:
        return DefectGroup.objects.filter(id=group_id).prefetch_related('defects').first()

    @staticmethod
    def get_by_user(user) -> QuerySet[DefectGroup]:
        return DefectGroup.objects.filter(created_by=user).prefetch_related('defects')

    @staticmethod
    def create(name: str, defect_ids: List, user) -> DefectGroup:
        group = DefectGroup.objects.create(name=name, created_by=user)
        group.defects.set(defect_ids)
        return group


class DefectTemplateRepository:
    @staticmethod
    def get_by_id(template_id) -> Optional[DefectTemplate]:
        return DefectTemplate.objects.filter(id=template_id).select_related(
            'category', 'criticality'
        ).first()

    @staticmethod
    def get_active() -> QuerySet[DefectTemplate]:
        return DefectTemplate.objects.filter(is_active=True).select_related(
            'category', 'criticality'
        )

    @staticmethod
    def get_by_category(category: DefectCategory) -> QuerySet[DefectTemplate]:
        return DefectTemplate.objects.filter(
            category=category,
            is_active=True
        ).select_related('criticality')


class StatusHistoryRepository:
    @staticmethod
    def get_by_defect(defect: Defect) -> QuerySet[StatusHistory]:
        return StatusHistory.objects.filter(defect=defect).select_related(
            'from_status', 'to_status', 'changed_by'
        )

    @staticmethod
    def create(
        defect: Defect,
        from_status: Optional[DefectStatus],
        to_status: DefectStatus,
        user,
        comment: str = ''
    ) -> StatusHistory:
        return StatusHistory.objects.create(
            defect=defect,
            from_status=from_status,
            to_status=to_status,
            changed_by=user,
            comment=comment
        )

    @staticmethod
    def get_last_transition_to_status(defect: Defect, status_code: str) -> Optional[StatusHistory]:
        return StatusHistory.objects.filter(
            defect=defect,
            to_status__code=status_code
        ).select_related('to_status').order_by('-created_at').first()


class DefectRouteRepository:
    @staticmethod
    def get_by_defect(defect: Defect) -> QuerySet[DefectRoute]:
        return DefectRoute.objects.filter(defect=defect).select_related(
            'responsible_user', 'assigned_by'
        )

    @staticmethod
    def get_current_route(defect: Defect) -> Optional[DefectRoute]:
        return DefectRoute.objects.filter(defect=defect).select_related(
            'responsible_user', 'assigned_by'
        ).order_by('-assigned_at').first()

    @staticmethod
    def create(defect: Defect, responsible_user, assigned_by) -> DefectRoute:
        return DefectRoute.objects.create(
            defect=defect,
            responsible_user=responsible_user,
            assigned_by=assigned_by
        )
