import io
import csv
from typing import Any, Dict, List, Optional, Type
from django.db import transaction
from django.db.models import Model
from django.contrib.contenttypes.models import ContentType
from django.utils import timezone
from django.core.files.base import ContentFile

from .models import AuditLog, ImportJob, ExportJob, SystemSetting


class AuditService:
    @staticmethod
    def log(
        user,
        action: str,
        entity: Optional[Model] = None,
        changes: Optional[Dict] = None,
        request=None,
        entity_type: Optional[ContentType] = None,
        entity_id: Optional[str] = None,
        entity_repr: Optional[str] = None
    ) -> AuditLog:
        ip_address = None
        user_agent = ''
        
        if request:
            x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
            if x_forwarded_for:
                ip_address = x_forwarded_for.split(',')[0].strip()
            else:
                ip_address = request.META.get('REMOTE_ADDR')
            user_agent = request.META.get('HTTP_USER_AGENT', '')
        
        if entity:
            entity_type = ContentType.objects.get_for_model(entity)
            entity_id = str(entity.pk)
            entity_repr = str(entity)
        
        return AuditLog.objects.create(
            user=user,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id or '',
            entity_repr=entity_repr or '',
            changes=changes or {},
            ip_address=ip_address,
            user_agent=user_agent
        )

    @staticmethod
    def get_entity_history(
        entity_type: str,
        entity_id: str
    ) -> List[AuditLog]:
        try:
            content_type = ContentType.objects.get(model=entity_type.lower())
        except ContentType.DoesNotExist:
            return []
        
        return list(AuditLog.objects.filter(
            entity_type=content_type,
            entity_id=entity_id
        ).select_related('user').order_by('-created_at'))

    @staticmethod
    def get_user_actions(
        user_id: int,
        filters: Optional[Dict] = None
    ) -> List[AuditLog]:
        queryset = AuditLog.objects.filter(user_id=user_id)
        
        if filters:
            if 'action' in filters:
                queryset = queryset.filter(action=filters['action'])
            if 'date_from' in filters:
                queryset = queryset.filter(created_at__gte=filters['date_from'])
            if 'date_to' in filters:
                queryset = queryset.filter(created_at__lte=filters['date_to'])
            if 'entity_type' in filters:
                try:
                    content_type = ContentType.objects.get(
                        model=filters['entity_type'].lower()
                    )
                    queryset = queryset.filter(entity_type=content_type)
                except ContentType.DoesNotExist:
                    pass
        
        return list(queryset.select_related('user', 'entity_type').order_by('-created_at'))

    @staticmethod
    def search_logs(filters: Optional[Dict] = None) -> List[AuditLog]:
        queryset = AuditLog.objects.all()
        
        if filters:
            if 'user_id' in filters:
                queryset = queryset.filter(user_id=filters['user_id'])
            if 'action' in filters:
                queryset = queryset.filter(action=filters['action'])
            if 'entity_type' in filters:
                try:
                    content_type = ContentType.objects.get(
                        model=filters['entity_type'].lower()
                    )
                    queryset = queryset.filter(entity_type=content_type)
                except ContentType.DoesNotExist:
                    pass
            if 'entity_id' in filters:
                queryset = queryset.filter(entity_id=filters['entity_id'])
            if 'date_from' in filters:
                queryset = queryset.filter(created_at__gte=filters['date_from'])
            if 'date_to' in filters:
                queryset = queryset.filter(created_at__lte=filters['date_to'])
            if 'ip_address' in filters:
                queryset = queryset.filter(ip_address=filters['ip_address'])
            if 'search' in filters:
                queryset = queryset.filter(entity_repr__icontains=filters['search'])
        
        return list(queryset.select_related('user', 'entity_type').order_by('-created_at'))


class ImportService:
    TEMPLATES = {
        ImportJob.ImportType.OBJECTS: [
            'code', 'name', 'object_type', 'address', 'description',
            'warranty_start_date', 'warranty_end_date', 'responsible_user_email'
        ],
        ImportJob.ImportType.DEFECTS: [
            'object_code', 'category_code', 'criticality_code', 'title',
            'description', 'location', 'detected_at', 'contractor_inn'
        ],
        ImportJob.ImportType.CONTRACTORS: [
            'name', 'inn', 'contact_person', 'contact_email',
            'contact_phone', 'address'
        ],
        ImportJob.ImportType.USERS: [
            'email', 'username', 'first_name', 'last_name',
            'phone', 'position', 'organization', 'role'
        ],
    }

    @staticmethod
    def create_import_job(file, import_type: str, user) -> ImportJob:
        job = ImportJob.objects.create(
            import_type=import_type,
            file=file,
            file_name=file.name,
            created_by=user
        )
        
        AuditService.log(
            user=user,
            action=AuditLog.Action.IMPORT,
            entity=job,
            changes={'status': 'created', 'import_type': import_type}
        )
        
        return job

    @staticmethod
    def validate_import(job: ImportJob) -> Dict[str, Any]:
        from .import_export.validators import ImportValidator
        
        job.status = ImportJob.Status.VALIDATING
        job.save(update_fields=['status'])
        
        validator = ImportValidator(job)
        result = validator.validate()
        
        job.total_rows = result.get('total_rows', 0)
        job.errors = result.get('errors', [])
        
        if result.get('is_valid', False):
            job.status = ImportJob.Status.PENDING
        else:
            job.status = ImportJob.Status.FAILED
        
        job.save(update_fields=['status', 'total_rows', 'errors'])
        
        return result

    @staticmethod
    @transaction.atomic
    def process_import(job: ImportJob) -> Dict[str, Any]:
        from .import_export.importers import (
            ObjectImporter, DefectImporter, ContractorImporter, UserImporter
        )
        
        importers = {
            ImportJob.ImportType.OBJECTS: ObjectImporter,
            ImportJob.ImportType.DEFECTS: DefectImporter,
            ImportJob.ImportType.CONTRACTORS: ContractorImporter,
            ImportJob.ImportType.USERS: UserImporter,
        }
        
        job.status = ImportJob.Status.PROCESSING
        job.started_at = timezone.now()
        job.save(update_fields=['status', 'started_at'])
        
        importer_class = importers.get(job.import_type)
        if not importer_class:
            job.status = ImportJob.Status.FAILED
            job.errors = [{'row': 0, 'error': 'Неизвестный тип импорта'}]
            job.completed_at = timezone.now()
            job.save(update_fields=['status', 'errors', 'completed_at'])
            return {'success': False, 'error': 'Неизвестный тип импорта'}
        
        importer = importer_class(job)
        result = importer.process()
        
        job.processed_rows = result.get('processed_rows', 0)
        job.success_rows = result.get('success_rows', 0)
        job.error_rows = result.get('error_rows', 0)
        job.errors = result.get('errors', [])
        job.completed_at = timezone.now()
        
        if job.error_rows == 0:
            job.status = ImportJob.Status.COMPLETED
        elif job.success_rows > 0:
            job.status = ImportJob.Status.PARTIAL
        else:
            job.status = ImportJob.Status.FAILED
        
        job.save(update_fields=[
            'status', 'processed_rows', 'success_rows',
            'error_rows', 'errors', 'completed_at'
        ])
        
        return result

    @staticmethod
    def get_import_template(import_type: str) -> Optional[bytes]:
        columns = ImportService.TEMPLATES.get(import_type)
        if not columns:
            return None
        
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(columns)
        
        return output.getvalue().encode('utf-8-sig')


class ExportService:
    @staticmethod
    def create_export_job(
        export_type: str,
        filters: Dict,
        format: str,
        user
    ) -> ExportJob:
        job = ExportJob.objects.create(
            export_type=export_type,
            format=format,
            filters=filters,
            created_by=user,
            expires_at=timezone.now() + timezone.timedelta(days=7)
        )
        
        AuditService.log(
            user=user,
            action=AuditLog.Action.EXPORT,
            entity=job,
            changes={'status': 'created', 'export_type': export_type, 'format': format}
        )
        
        return job

    @staticmethod
    def process_export(job: ExportJob) -> Dict[str, Any]:
        from .import_export.exporters import (
            ObjectExporter, DefectExporter, InspectionExporter, ContractorExporter,
            UserExporter, AuditExporter
        )
        
        exporters = {
            ExportJob.ExportType.OBJECTS: ObjectExporter,
            ExportJob.ExportType.DEFECTS: DefectExporter,
            ExportJob.ExportType.INSPECTIONS: InspectionExporter,
            ExportJob.ExportType.CONTRACTORS: ContractorExporter,
            ExportJob.ExportType.USERS: UserExporter,
            ExportJob.ExportType.AUDIT: AuditExporter,
        }
        
        job.status = ExportJob.Status.PROCESSING
        job.save(update_fields=['status'])
        
        exporter_class = exporters.get(job.export_type)
        if not exporter_class:
            job.status = ExportJob.Status.FAILED
            job.completed_at = timezone.now()
            job.save(update_fields=['status', 'completed_at'])
            return {'success': False, 'error': 'Неизвестный тип экспорта'}
        
        exporter = exporter_class(job)
        result = exporter.export()
        
        if result.get('success'):
            file_content = result.get('content')
            file_name = result.get('file_name')
            
            job.file.save(file_name, ContentFile(file_content))
            job.file_size = len(file_content)
            job.status = ExportJob.Status.COMPLETED
        else:
            job.status = ExportJob.Status.FAILED
        
        job.completed_at = timezone.now()
        job.save(update_fields=['status', 'file', 'file_size', 'completed_at'])
        
        return result

    @staticmethod
    def download_export(job_id: str, user) -> Optional[ExportJob]:
        try:
            job = ExportJob.objects.get(id=job_id)
        except ExportJob.DoesNotExist:
            return None
        
        if job.is_expired:
            return None
        
        if job.status != ExportJob.Status.COMPLETED:
            return None
        
        return job


class SystemSettingService:
    DEFAULT_SETTINGS = {
        'notification_email_enabled': {'value': True, 'description': 'Включить email-уведомления'},
        'notification_telegram_enabled': {'value': True, 'description': 'Включить Telegram-уведомления'},
        'default_response_days': {'value': 3, 'description': 'Срок реакции по умолчанию (дней)'},
        'default_resolution_days': {'value': 14, 'description': 'Срок устранения по умолчанию (дней)'},
        'export_file_expiry_days': {'value': 7, 'description': 'Срок хранения экспортированных файлов (дней)'},
        'max_import_file_size_mb': {'value': 50, 'description': 'Максимальный размер файла импорта (МБ)'},
        'session_timeout_minutes': {'value': 60, 'description': 'Время сессии (минут)'},
    }

    @staticmethod
    def get(key: str, default: Any = None) -> Any:
        try:
            setting = SystemSetting.objects.get(key=key)
            return setting.value
        except SystemSetting.DoesNotExist:
            if key in SystemSettingService.DEFAULT_SETTINGS:
                return SystemSettingService.DEFAULT_SETTINGS[key]['value']
            return default

    @staticmethod
    def set(key: str, value: Any, user) -> SystemSetting:
        setting, created = SystemSetting.objects.update_or_create(
            key=key,
            defaults={
                'value': value,
                'updated_by': user
            }
        )
        
        if not setting.description and key in SystemSettingService.DEFAULT_SETTINGS:
            setting.description = SystemSettingService.DEFAULT_SETTINGS[key]['description']
            setting.save(update_fields=['description'])
        
        AuditService.log(
            user=user,
            action=AuditLog.Action.UPDATE,
            entity=setting,
            changes={'key': key, 'value': value}
        )
        
        return setting

    @staticmethod
    def get_all() -> List[SystemSetting]:
        existing_keys = set(
            SystemSetting.objects.values_list('key', flat=True)
        )
        
        for key, data in SystemSettingService.DEFAULT_SETTINGS.items():
            if key not in existing_keys:
                SystemSetting.objects.create(
                    key=key,
                    value=data['value'],
                    description=data['description']
                )
        
        return list(SystemSetting.objects.all().order_by('key'))
