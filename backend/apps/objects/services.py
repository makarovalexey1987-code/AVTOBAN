from typing import Optional, Dict, Any, List
from django.db import transaction
from django.utils import timezone
from django.core.exceptions import ValidationError

from .models import Object, ObjectContractor, ObjectChangeLog, Contractor
from .repositories import (
    ObjectRepository,
    ObjectContractorRepository,
    ObjectChangeLogRepository
)
from .serializers import REQUIRED_FIELDS_FOR_ACTIVATION, get_missing_required_fields


class ObjectService:
    def __init__(self):
        self.repository = ObjectRepository()
        self.contractor_repository = ObjectContractorRepository()
        self.changelog_repository = ObjectChangeLogRepository()

    @transaction.atomic
    def create(self, data: Dict[str, Any], user) -> Object:
        data.setdefault('status', Object.Status.DRAFT)
        obj = Object.objects.create(**data)

        self.changelog_repository.create(
            obj=obj,
            user=user,
            action=ObjectChangeLog.Action.CREATE,
            changes={'created_fields': list(data.keys())}
        )

        return obj

    @transaction.atomic
    def update(self, obj: Object, data: Dict[str, Any], user) -> Object:
        changes = {}

        for field, new_value in data.items():
            old_value = getattr(obj, field, None)
            if hasattr(old_value, 'pk'):
                old_value = old_value.pk
            if old_value != new_value:
                changes[field] = {
                    'old': str(old_value) if old_value is not None else None,
                    'new': str(new_value) if new_value is not None else None
                }
                setattr(obj, field, new_value)

        if changes:
            obj.save()
            self.changelog_repository.create(
                obj=obj,
                user=user,
                action=ObjectChangeLog.Action.UPDATE,
                changes=changes
            )

        return obj

    @transaction.atomic
    def archive(self, obj: Object, user) -> Object:
        obj.soft_delete()

        self.changelog_repository.create(
            obj=obj,
            user=user,
            action=ObjectChangeLog.Action.ARCHIVE,
            changes={'archived_at': str(obj.deleted_at)}
        )

        return obj

    @transaction.atomic
    def restore(self, obj: Object, user) -> Object:
        obj.restore()

        self.changelog_repository.create(
            obj=obj,
            user=user,
            action=ObjectChangeLog.Action.RESTORE,
            changes={'restored_at': str(timezone.now())}
        )

        return obj

    def activate(self, obj: Object, user) -> Object:
        if obj.status == Object.Status.ACTIVE:
            return obj
        missing = get_missing_required_fields(obj)
        if missing:
            raise ValidationError(
                {'missing_required_fields': missing},
                code='missing_required_fields'
            )
        with transaction.atomic():
            obj.status = Object.Status.ACTIVE
            obj.save(update_fields=['status', 'updated_at'])
            self.changelog_repository.create(
                obj=obj,
                user=user,
                action=ObjectChangeLog.Action.UPDATE,
                changes={'status': {'old': Object.Status.DRAFT, 'new': Object.Status.ACTIVE}}
            )
        return obj

    def get_defect_history(
        self,
        obj: Object,
        date_from=None,
        date_to=None,
        category_id=None
    ) -> List[Dict[str, Any]]:
        qs = obj.defects.filter(is_deleted=False)
        if date_from is not None:
            qs = qs.filter(detected_at__gte=date_from)
        if date_to is not None:
            qs = qs.filter(detected_at__lte=date_to)
        if category_id is not None:
            qs = qs.filter(category_id=category_id)
        qs = qs.select_related('category', 'status').order_by('-detected_at')

        return [
            {
                'id': str(d.id),
                'code': d.code,
                'title': d.title,
                'category': {'id': str(d.category_id), 'name': d.category.name, 'code': d.category.code} if d.category else None,
                'status': {'id': str(d.status_id), 'name': d.status.name, 'code': d.status.code} if d.status else None,
                'detected_at': d.detected_at,
                'resolution_deadline': d.resolution_deadline,
                'outcome': d.status.name if d.status else None,
            }
            for d in qs
        ]

    @transaction.atomic
    def assign_contractor(
        self,
        obj: Object,
        contractor: Contractor,
        data: Dict[str, Any]
    ) -> ObjectContractor:
        work_type = data.get('work_type', '')
        road_zone = data.get('road_zone', '') or ''
        object_contractor, created = ObjectContractor.objects.update_or_create(
            object=obj,
            contractor=contractor,
            work_type=work_type,
            road_zone=road_zone,
            defaults={
                'contract_number': data.get('contract_number', ''),
                'contract_date': data.get('contract_date'),
                'warranty_start_date': data.get('warranty_start_date'),
                'warranty_end_date': data.get('warranty_end_date'),
                'is_active': True
            }
        )

        return object_contractor

    @transaction.atomic
    def remove_contractor(self, obj: Object, contractor: Contractor) -> bool:
        updated = ObjectContractor.objects.filter(
            object=obj,
            contractor=contractor
        ).update(is_active=False)

        return updated > 0

    def export(self, obj: Object, format: str = 'json') -> Dict[str, Any]:
        data = {
            'id': obj.id,
            'code': obj.code,
            'name': obj.name,
            'object_type': obj.object_type.name if obj.object_type else None,
            'address': obj.address,
            'description': obj.description,
            'passport_data': obj.passport_data,
            'warranty_start_date': str(obj.warranty_start_date) if obj.warranty_start_date else None,
            'warranty_end_date': str(obj.warranty_end_date) if obj.warranty_end_date else None,
            'responsible_user': obj.responsible_user.get_full_name() if obj.responsible_user else None,
            'is_active': obj.is_active,
            'created_at': obj.created_at.isoformat(),
            'updated_at': obj.updated_at.isoformat(),
            'contractors': [
                {
                    'name': oc.contractor.name,
                    'inn': oc.contractor.inn,
                    'work_type': oc.work_type,
                    'contract_number': oc.contract_number,
                    'contract_date': str(oc.contract_date) if oc.contract_date else None,
                }
                for oc in obj.object_contractors.filter(is_active=True).select_related('contractor')
            ]
        }

        return data


class ContractorService:
    @transaction.atomic
    def create(self, data: Dict[str, Any]) -> Contractor:
        return Contractor.objects.create(**data)

    @transaction.atomic
    def update(self, contractor: Contractor, data: Dict[str, Any]) -> Contractor:
        for field, value in data.items():
            setattr(contractor, field, value)
        contractor.save()
        return contractor

    @transaction.atomic
    def deactivate(self, contractor: Contractor) -> Contractor:
        contractor.is_active = False
        contractor.save(update_fields=['is_active', 'updated_at'])
        return contractor

    @transaction.atomic
    def activate(self, contractor: Contractor) -> Contractor:
        contractor.is_active = True
        contractor.save(update_fields=['is_active', 'updated_at'])
        return contractor
