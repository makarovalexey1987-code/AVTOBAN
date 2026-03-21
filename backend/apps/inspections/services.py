import logging
from typing import Dict, Any, Optional

from django.db import transaction
from django.utils import timezone
from django.core.files.base import ContentFile
from rest_framework.exceptions import PermissionDenied

from apps.reports.generators.pdf import ActPDFGenerator

from .models import (
    Inspection,
    InspectionStatus,
    InspectionParticipant,
    InspectionDefect,
    InspectionMedia,
    InspectionAct
)
from .repositories import (
    InspectionRepository,
    InspectionStatusRepository,
    InspectionParticipantRepository,
    InspectionDefectRepository,
    InspectionActRepository
)

logger = logging.getLogger(__name__)

INSPECTION_PARTICIPATION_CONFIRMED_TYPE = 'INSPECTION_PARTICIPATION_CONFIRMED'

MEDIA_EDIT_REQUIRES_IN_PROGRESS = (
    'Добавление и удаление медиа осмотра доступны только при статусе «В процессе» (IN_PROGRESS).'
)


class InspectionService:
    def __init__(self):
        self.repository = InspectionRepository()
        self.status_repository = InspectionStatusRepository()
        self.participant_repository = InspectionParticipantRepository()
        self.defect_repository = InspectionDefectRepository()
        self.act_repository = InspectionActRepository()

    def _ensure_inspection_media_editable(self, inspection: Inspection) -> None:
        if inspection.status.code != InspectionStatus.StatusCode.IN_PROGRESS:
            raise PermissionDenied(detail=MEDIA_EDIT_REQUIRES_IN_PROGRESS)

    @transaction.atomic
    def create(self, data: Dict[str, Any], user) -> Inspection:
        if 'code' not in data or not data['code']:
            data['code'] = Inspection.generate_code()

        if 'status' not in data:
            planned_status = self.status_repository.get_by_code(
                InspectionStatus.StatusCode.PLANNED
            )
            if planned_status:
                data['status'] = planned_status

        data['created_by'] = user
        inspection = Inspection.objects.create(**data)

        InspectionParticipant.objects.create(
            inspection=inspection,
            user=user,
            role=InspectionParticipant.Role.ORGANIZER,
            confirmation_status=InspectionParticipant.ConfirmationStatus.CONFIRMED,
            confirmed_at=timezone.now()
        )

        return inspection

    @transaction.atomic
    def update(self, inspection: Inspection, data: Dict[str, Any], user) -> Inspection:
        for field, value in data.items():
            setattr(inspection, field, value)
        inspection.save()
        return inspection

    @transaction.atomic
    def cancel(self, inspection: Inspection, user, reason: str = '') -> Inspection:
        cancelled_status = self.status_repository.get_by_code(
            InspectionStatus.StatusCode.CANCELLED
        )
        if cancelled_status:
            inspection.status = cancelled_status

        if reason:
            inspection.result_summary = f"Отменен: {reason}"

        inspection.save()
        return inspection

    @transaction.atomic
    def invite_participant(
        self,
        inspection: Inspection,
        participant_data: Dict[str, Any],
        user
    ) -> InspectionParticipant:
        participant = InspectionParticipant.objects.create(
            inspection=inspection,
            **participant_data
        )

        if inspection.status.code == InspectionStatus.StatusCode.PLANNED:
            invited_status = self.status_repository.get_by_code(
                InspectionStatus.StatusCode.INVITED
            )
            if invited_status:
                inspection.status = invited_status
                inspection.save(update_fields=['status', 'updated_at'])

        return participant

    @transaction.atomic
    def confirm_participation(
        self,
        inspection: Inspection,
        participant: InspectionParticipant,
        user
    ) -> InspectionParticipant:
        if participant.confirmation_status == InspectionParticipant.ConfirmationStatus.CONFIRMED:
            return participant

        participant.confirmation_status = InspectionParticipant.ConfirmationStatus.CONFIRMED
        participant.confirmed_at = timezone.now()
        participant.save(update_fields=['confirmation_status', 'confirmed_at'])

        pending_count = InspectionParticipant.objects.filter(
            inspection=inspection,
            confirmation_status=InspectionParticipant.ConfirmationStatus.PENDING
        ).count()

        if pending_count == 0 and inspection.status.code == InspectionStatus.StatusCode.INVITED:
            confirmed_status = self.status_repository.get_by_code(
                InspectionStatus.StatusCode.CONFIRMED
            )
            if confirmed_status:
                inspection.status = confirmed_status
                inspection.save(update_fields=['status', 'updated_at'])

        self._notify_participation_confirmed(inspection, participant, user)

        return participant

    def _notify_participation_confirmed(
        self,
        inspection: Inspection,
        participant: InspectionParticipant,
        actor,
    ) -> None:
        try:
            from apps.notifications.services import NotificationService

            inspection = Inspection.objects.select_related('object', 'created_by').get(pk=inspection.pk)
            participant = InspectionParticipant.objects.select_related('contractor', 'user').get(
                pk=participant.pk
            )

            planned_date = (
                inspection.planned_date.strftime('%d.%m.%Y') if inspection.planned_date else ''
            )
            planned_time = (
                inspection.planned_time.strftime('%H:%M') if inspection.planned_time else ''
            )
            object_name = inspection.object.name if inspection.object_id else ''
            if participant.contractor:
                participant_name = participant.contractor.name
            elif participant.user:
                participant_name = (
                    participant.user.get_full_name() or participant.user.email or ''
                )
            else:
                participant_name = ''
            confirmer_name = actor.get_full_name() or getattr(actor, 'email', '') or ''

            context = {
                'inspection_code': inspection.code,
                'inspection_title': inspection.title,
                'planned_date': planned_date,
                'planned_time': planned_time,
                'location': inspection.location or '',
                'object_name': object_name,
                'participant_name': participant_name,
                'confirmer_name': confirmer_name,
            }

            recipients = []
            seen_ids = {actor.pk}

            if inspection.created_by_id and inspection.created_by_id not in seen_ids:
                recipients.append(inspection.created_by)
                seen_ids.add(inspection.created_by_id)

            for p in InspectionParticipant.objects.filter(
                inspection=inspection,
                role=InspectionParticipant.Role.INSPECTOR,
            ).exclude(user_id__isnull=True):
                if p.user_id and p.user_id not in seen_ids:
                    recipients.append(p.user)
                    seen_ids.add(p.user_id)

            service = NotificationService()
            for recipient in recipients:
                service.send(
                    recipient=recipient,
                    notification_type_code=INSPECTION_PARTICIPATION_CONFIRMED_TYPE,
                    context=context,
                    related_object=inspection,
                )
        except Exception as e:
            logger.error('Error sending inspection participation confirmed notifications: %s', e)

    @transaction.atomic
    def decline_participation(
        self,
        inspection: Inspection,
        participant: InspectionParticipant,
        user,
        reason: str = ''
    ) -> InspectionParticipant:
        participant.confirmation_status = InspectionParticipant.ConfirmationStatus.DECLINED
        participant.confirmed_at = timezone.now()
        if reason:
            participant.notes = reason
        participant.save(update_fields=['confirmation_status', 'confirmed_at', 'notes'])
        return participant

    @transaction.atomic
    def start(self, inspection: Inspection, user) -> Inspection:
        in_progress_status = self.status_repository.get_by_code(
            InspectionStatus.StatusCode.IN_PROGRESS
        )
        if in_progress_status:
            inspection.status = in_progress_status

        inspection.actual_start = timezone.now()
        inspection.save(update_fields=['status', 'actual_start', 'updated_at'])
        return inspection

    @transaction.atomic
    def complete(
        self,
        inspection: Inspection,
        user,
        result_summary: str = ''
    ) -> Inspection:
        completed_status = self.status_repository.get_by_code(
            InspectionStatus.StatusCode.COMPLETED
        )
        if completed_status:
            inspection.status = completed_status

        inspection.actual_end = timezone.now()
        inspection.completed_by = user
        inspection.result_summary = result_summary
        inspection.save(update_fields=[
            'status', 'actual_end', 'completed_by', 'result_summary', 'updated_at'
        ])
        return inspection

    @transaction.atomic
    def add_defect(
        self,
        inspection: Inspection,
        defect,
        user,
        notes: str = ''
    ) -> InspectionDefect:
        inspection_defect = InspectionDefect.objects.create(
            inspection=inspection,
            defect=defect,
            status_before=defect.status if hasattr(defect, 'status') else None,
            notes=notes
        )
        return inspection_defect

    @transaction.atomic
    def remove_defect(self, inspection: Inspection, defect, user) -> bool:
        deleted_count, _ = InspectionDefect.objects.filter(
            inspection=inspection,
            defect=defect
        ).delete()
        return deleted_count > 0

    @transaction.atomic
    def generate_act(self, inspection: Inspection, user) -> InspectionAct:
        act, created = InspectionAct.objects.get_or_create(
            inspection=inspection,
            defaults={
                'act_number': self._generate_act_number(inspection),
                'act_date': timezone.now().date(),
                'generated_by': user,
                'generated_at': timezone.now()
            }
        )

        if not created:
            act.generated_at = timezone.now()
            act.generated_by = user
            act.save(update_fields=['generated_at', 'generated_by'])

        pdf_content = self._generate_act_pdf(inspection, act)
        if pdf_content:
            filename = f"act_{act.act_number.replace('/', '_')}.pdf"
            act.file.save(filename, ContentFile(pdf_content), save=True)

        return act

    def _generate_act_number(self, inspection: Inspection) -> str:
        today = timezone.now()
        return f"ACT-{inspection.code}-{today.strftime('%Y%m%d')}"

    def _prepare_act_data(self, inspection: Inspection) -> Dict[str, Any]:
        """Подготовка данных для шаблона reports/inspection_act.html (совместимость с ActService)."""
        participants = inspection.participants.select_related('user', 'contractor').all()
        defects = inspection.inspection_defects.select_related('defect', 'status_before', 'status_after').all()
        road_address = inspection.road_address or {}

        return {
            'inspection_code': inspection.code,
            'inspection_date': inspection.planned_date,
            'object_name': inspection.object.name if inspection.object else '',
            'object_address': inspection.object.address if inspection.object else '',
            'inspection_type': inspection.get_inspection_type_label(),
            'title': inspection.title,
            'description': inspection.description or '',
            'location': inspection.location or '',
            'road_name': road_address.get('road_name', ''),
            'road_km': road_address.get('km', ''),
            'road_picket': road_address.get('picket', ''),
            'road_direction': road_address.get('direction', ''),
            'result_summary': inspection.result_summary or '',
            'participants': [
                {
                    'name': p.user.get_full_name() if p.user else (p.contractor.name if p.contractor else ''),
                    'role': p.get_role_display(),
                    'attended': p.attended,
                }
                for p in participants
            ],
            'defects': [
                {
                    'code': d.defect.code,
                    'title': d.defect.title,
                    'status_before': d.status_before.name if d.status_before else '',
                    'status_after': d.status_after.name if d.status_after else '',
                    'notes': d.notes,
                }
                for d in defects
            ],
            'created_by': inspection.created_by.get_full_name() if inspection.created_by else '',
        }

    def _generate_act_pdf(self, inspection: Inspection, act: InspectionAct) -> Optional[bytes]:
        act_data = self._prepare_act_data(inspection)
        generator = ActPDFGenerator(
            title='Акт осмотра',
            template_name='reports/inspection_act.html'
        )
        file_content = generator.generate_act(act_data)
        return file_content.read()

    def add_media(
        self,
        inspection: Inspection,
        file,
        file_type: str,
        user,
        description: str = ''
    ) -> InspectionMedia:
        self._ensure_inspection_media_editable(inspection)
        media = InspectionMedia.objects.create(
            inspection=inspection,
            file=file,
            file_type=file_type,
            file_size=file.size if hasattr(file, 'size') else 0,
            description=description,
            uploaded_by=user
        )
        return media

    def delete_media(self, media: InspectionMedia) -> bool:
        inspection = Inspection.objects.select_related('status').get(pk=media.inspection_id)
        self._ensure_inspection_media_editable(inspection)
        if media.file:
            media.file.delete(save=False)
        if media.thumbnail:
            media.thumbnail.delete(save=False)
        media.delete()
        return True
