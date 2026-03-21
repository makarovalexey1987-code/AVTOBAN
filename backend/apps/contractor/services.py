from datetime import date
from django.db.models import Q
from django.core.exceptions import PermissionDenied

from apps.defects.repositories import DefectRepository
from apps.inspections.models import InspectionParticipant
from apps.notifications.models import Notification
from apps.objects.models import ObjectContractor


class ContractorDashboardService:
    def get_dashboard_data(self, user):
        contractor_id = user.contractor_id
        if contractor_id is None:
            raise PermissionDenied('Пользователь не привязан к подрядчику.')

        defects_qs = DefectRepository.get_by_contractor(contractor_id)
        today = date.today()

        total_count = defects_qs.count()
        assigned_count = defects_qs.filter(status__code='ASSIGNED').count()
        in_progress_count = defects_qs.filter(status__code='IN_PROGRESS').count()
        on_review_count = defects_qs.filter(status__code='ON_REVIEW').count()
        in_dispute_count = defects_qs.filter(status__code='IN_DISPUTE').count()
        closed_count = defects_qs.filter(status__code='CLOSED').count()

        overdue_count = defects_qs.filter(
            status__is_final=False
        ).filter(
            Q(response_deadline__lt=today) | Q(resolution_deadline__lt=today)
        ).count()

        stats = {
            'total': total_count,
            'awaiting_action': assigned_count,
            'in_progress': in_progress_count,
            'under_review': on_review_count,
            'resolved': closed_count,
            'disputed': in_dispute_count,
            'overdue': overdue_count,
        }

        awaiting_action = list(
            defects_qs.filter(status__code='ASSIGNED')[:10]
        )
        in_progress = list(
            defects_qs.filter(status__code='IN_PROGRESS')[:10]
        )

        inspection_invites = list(
            InspectionParticipant.objects.filter(
                Q(user_id=user.id) | Q(contractor_id=contractor_id),
                confirmation_status=InspectionParticipant.ConfirmationStatus.PENDING
            ).select_related('inspection', 'inspection__object')[:20]
        )

        notifications = list(
            Notification.objects.filter(recipient=user)
            .select_related('notification_type', 'channel')[:20]
        )

        warranty_cases = list(
            defects_qs.filter(process_type='WARRANTY', status__is_final=False)[:20]
        )

        object_contractors = ObjectContractor.objects.filter(
            contractor_id=contractor_id,
            is_active=True
        ).select_related('object').order_by('-contract_date')[:50]
        my_objects = [oc.object for oc in object_contractors if oc.object and not oc.object.is_deleted]

        warranty_obligations = [
            obj for obj in my_objects
            if obj.warranty_end_date and obj.warranty_end_date >= today
        ]

        return {
            'stats': stats,
            'awaiting_action': awaiting_action,
            'in_progress': in_progress,
            'inspection_invites': inspection_invites,
            'notifications': notifications,
            'warranty_cases': warranty_cases,
            'my_objects': my_objects,
            'warranty_obligations': warranty_obligations,
        }
