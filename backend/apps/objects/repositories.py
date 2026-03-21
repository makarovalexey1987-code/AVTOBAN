from typing import Optional, List
from django.db.models import QuerySet, Q
from django.contrib.auth import get_user_model

from .models import Object, ObjectType, Contractor, ObjectContractor, ObjectChangeLog

User = get_user_model()


class ObjectRepository:
    @staticmethod
    def get_by_id(object_id: int) -> Optional[Object]:
        return Object.objects.filter(id=object_id, is_deleted=False).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[Object]:
        return Object.objects.filter(code=code, is_deleted=False).first()

    @staticmethod
    def get_list(filters: dict = None) -> QuerySet[Object]:
        queryset = Object.objects.filter(is_deleted=False).select_related(
            'object_type', 'responsible_user'
        ).prefetch_related('object_contractors__contractor')

        if not filters:
            return queryset

        if filters.get('object_type'):
            queryset = queryset.filter(object_type_id=filters['object_type'])

        if filters.get('is_active') is not None:
            queryset = queryset.filter(is_active=filters['is_active'])

        if filters.get('responsible_user'):
            queryset = queryset.filter(responsible_user_id=filters['responsible_user'])

        if filters.get('warranty_end_date_from'):
            queryset = queryset.filter(warranty_end_date__gte=filters['warranty_end_date_from'])

        if filters.get('warranty_end_date_to'):
            queryset = queryset.filter(warranty_end_date__lte=filters['warranty_end_date_to'])

        if filters.get('search'):
            search_term = filters['search']
            queryset = queryset.filter(
                Q(name__icontains=search_term) |
                Q(code__icontains=search_term) |
                Q(address__icontains=search_term)
            )

        if filters.get('contractor'):
            queryset = queryset.filter(
                object_contractors__contractor_id=filters['contractor'],
                object_contractors__is_active=True
            ).distinct()

        return queryset

    @staticmethod
    def get_active_objects() -> QuerySet[Object]:
        return Object.objects.filter(is_deleted=False, is_active=True).select_related(
            'object_type', 'responsible_user'
        )

    @staticmethod
    def get_objects_by_user(user) -> QuerySet[Object]:
        return Object.objects.filter(
            responsible_user=user,
            is_deleted=False
        ).select_related('object_type')

    @staticmethod
    def get_objects_by_contractor(contractor: Contractor) -> QuerySet[Object]:
        return Object.objects.filter(
            object_contractors__contractor=contractor,
            object_contractors__is_active=True,
            is_deleted=False
        ).select_related('object_type', 'responsible_user').distinct()


class ObjectTypeRepository:
    @staticmethod
    def get_by_id(type_id: int) -> Optional[ObjectType]:
        return ObjectType.objects.filter(id=type_id).first()

    @staticmethod
    def get_active() -> QuerySet[ObjectType]:
        return ObjectType.objects.filter(is_active=True)

    @staticmethod
    def get_all() -> QuerySet[ObjectType]:
        return ObjectType.objects.all()


class ContractorRepository:
    @staticmethod
    def get_by_id(contractor_id: int) -> Optional[Contractor]:
        return Contractor.objects.filter(id=contractor_id).first()

    @staticmethod
    def get_by_inn(inn: str) -> Optional[Contractor]:
        return Contractor.objects.filter(inn=inn).first()

    @staticmethod
    def get_active() -> QuerySet[Contractor]:
        return Contractor.objects.filter(is_active=True)

    @staticmethod
    def get_all() -> QuerySet[Contractor]:
        return Contractor.objects.all()


class ObjectContractorRepository:
    @staticmethod
    def get_by_object(obj: Object) -> QuerySet[ObjectContractor]:
        return ObjectContractor.objects.filter(object=obj).select_related('contractor')

    @staticmethod
    def get_active_by_object(obj: Object) -> QuerySet[ObjectContractor]:
        return ObjectContractor.objects.filter(object=obj, is_active=True).select_related('contractor')

    @staticmethod
    def get_by_object_and_contractor(obj: Object, contractor: Contractor) -> Optional[ObjectContractor]:
        return ObjectContractor.objects.filter(object=obj, contractor=contractor).first()

    @staticmethod
    def resolve_contractor_from_matrix(
        obj: Object,
        work_type: str,
        road_zone: str = ''
    ) -> Optional[Contractor]:
        """
        Определяет подрядчика по матрице ответственности.
        work_type - тип работ (из DefectCategory.work_type).
        road_zone - дорожная зона (из Defect.location или пусто).
        Сначала ищется точное совпадение по зоне, затем fallback на пустую зону.
        """
        if not work_type or not work_type.strip():
            return None

        work_type = work_type.strip()
        road_zone = (road_zone or '').strip()

        base_qs = ObjectContractor.objects.filter(
            object=obj,
            work_type=work_type,
            is_active=True,
            contractor__is_active=True
        ).select_related('contractor')

        if road_zone:
            exact = base_qs.filter(road_zone=road_zone).first()
            if exact:
                return exact.contractor

        fallback = base_qs.filter(road_zone='').first()
        return fallback.contractor if fallback else None


class ObjectChangeLogRepository:
    @staticmethod
    def get_by_object(obj: Object) -> QuerySet[ObjectChangeLog]:
        return ObjectChangeLog.objects.filter(object=obj).select_related('user')

    @staticmethod
    def create(obj: Object, user, action: str, changes: dict) -> ObjectChangeLog:
        return ObjectChangeLog.objects.create(
            object=obj,
            user=user,
            action=action,
            changes=changes
        )
