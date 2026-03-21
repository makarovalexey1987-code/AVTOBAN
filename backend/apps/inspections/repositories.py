from typing import Optional, List
from datetime import timedelta
from django.db.models import QuerySet, Q
from django.utils import timezone
from django.contrib.auth import get_user_model

from .models import (
    Inspection,
    InspectionStatus,
    InspectionParticipant,
    InspectionDefect,
    InspectionMedia,
    InspectionAct
)

User = get_user_model()


class InspectionRepository:
    @staticmethod
    def get_by_id(inspection_id) -> Optional[Inspection]:
        return Inspection.objects.filter(
            id=inspection_id,
            is_deleted=False
        ).select_related('object', 'status', 'created_by', 'completed_by').first()

    @staticmethod
    def get_by_code(code: str) -> Optional[Inspection]:
        return Inspection.objects.filter(
            code=code,
            is_deleted=False
        ).select_related('object', 'status', 'created_by', 'completed_by').first()

    @staticmethod
    def get_list(filters: dict = None) -> QuerySet[Inspection]:
        queryset = Inspection.objects.filter(is_deleted=False).select_related(
            'object', 'status', 'created_by', 'completed_by'
        ).prefetch_related('participants__user', 'participants__contractor')

        if not filters:
            return queryset

        if filters.get('object'):
            queryset = queryset.filter(object_id=filters['object'])

        if filters.get('status'):
            queryset = queryset.filter(status_id=filters['status'])

        if filters.get('planned_date_from'):
            queryset = queryset.filter(planned_date__gte=filters['planned_date_from'])

        if filters.get('planned_date_to'):
            queryset = queryset.filter(planned_date__lte=filters['planned_date_to'])

        if filters.get('created_by'):
            queryset = queryset.filter(created_by_id=filters['created_by'])

        if filters.get('participant'):
            queryset = queryset.filter(
                participants__user_id=filters['participant']
            ).distinct()

        if filters.get('search'):
            search_term = filters['search']
            queryset = queryset.filter(
                Q(code__icontains=search_term) |
                Q(title__icontains=search_term) |
                Q(description__icontains=search_term) |
                Q(object__name__icontains=search_term) |
                Q(object__code__icontains=search_term)
            )

        return queryset

    @staticmethod
    def get_by_object(object_id) -> QuerySet[Inspection]:
        return Inspection.objects.filter(
            object_id=object_id,
            is_deleted=False
        ).select_related('status', 'created_by')

    @staticmethod
    def get_by_participant(user_id) -> QuerySet[Inspection]:
        return Inspection.objects.filter(
            participants__user_id=user_id,
            is_deleted=False
        ).select_related('object', 'status', 'created_by').distinct()

    @staticmethod
    def get_upcoming(days: int = 7) -> QuerySet[Inspection]:
        today = timezone.now().date()
        end_date = today + timedelta(days=days)
        return Inspection.objects.filter(
            planned_date__gte=today,
            planned_date__lte=end_date,
            is_deleted=False,
            status__code__in=[
                InspectionStatus.StatusCode.PLANNED,
                InspectionStatus.StatusCode.INVITED,
                InspectionStatus.StatusCode.CONFIRMED
            ]
        ).select_related('object', 'status', 'created_by').order_by('planned_date', 'planned_time')

    @staticmethod
    def get_awaiting_confirmation() -> QuerySet[Inspection]:
        return Inspection.objects.filter(
            is_deleted=False,
            participants__confirmation_status=InspectionParticipant.ConfirmationStatus.PENDING
        ).select_related('object', 'status', 'created_by').distinct()


class InspectionStatusRepository:
    @staticmethod
    def get_by_id(status_id: int) -> Optional[InspectionStatus]:
        return InspectionStatus.objects.filter(id=status_id).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[InspectionStatus]:
        return InspectionStatus.objects.filter(code=code).first()

    @staticmethod
    def get_active() -> QuerySet[InspectionStatus]:
        return InspectionStatus.objects.filter(is_active=True)

    @staticmethod
    def get_all() -> QuerySet[InspectionStatus]:
        return InspectionStatus.objects.all()


class InspectionParticipantRepository:
    @staticmethod
    def get_by_inspection(inspection: Inspection) -> QuerySet[InspectionParticipant]:
        return InspectionParticipant.objects.filter(
            inspection=inspection
        ).select_related('user', 'contractor')

    @staticmethod
    def get_by_user(user) -> QuerySet[InspectionParticipant]:
        return InspectionParticipant.objects.filter(
            user=user
        ).select_related('inspection', 'inspection__object', 'inspection__status')

    @staticmethod
    def get_pending_confirmations(user) -> QuerySet[InspectionParticipant]:
        return InspectionParticipant.objects.filter(
            user=user,
            confirmation_status=InspectionParticipant.ConfirmationStatus.PENDING
        ).select_related('inspection', 'inspection__object')


class InspectionDefectRepository:
    @staticmethod
    def get_by_inspection(inspection: Inspection) -> QuerySet[InspectionDefect]:
        return InspectionDefect.objects.filter(
            inspection=inspection
        ).select_related('defect', 'defect__status', 'status_before', 'status_after')

    @staticmethod
    def get_by_defect(defect_id) -> QuerySet[InspectionDefect]:
        return InspectionDefect.objects.filter(
            defect_id=defect_id
        ).select_related('inspection', 'inspection__object')


class InspectionMediaRepository:
    @staticmethod
    def get_by_inspection(inspection: Inspection) -> QuerySet[InspectionMedia]:
        return InspectionMedia.objects.filter(
            inspection=inspection
        ).select_related('uploaded_by')


class InspectionActRepository:
    @staticmethod
    def get_by_inspection(inspection: Inspection) -> Optional[InspectionAct]:
        return InspectionAct.objects.filter(inspection=inspection).first()
