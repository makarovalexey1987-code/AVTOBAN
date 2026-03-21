import csv
import io
from abc import ABC, abstractmethod
from typing import Any, Dict, List

from django.utils import timezone


class BaseExporter(ABC):
    def __init__(self, job):
        self.job = job

    def export(self) -> Dict[str, Any]:
        try:
            data = self._get_data()
            
            if self.job.format == 'CSV':
                content = self._export_csv(data)
                file_name = f'{self.job.code}.csv'
            else:
                content = self._export_xlsx(data)
                file_name = f'{self.job.code}.xlsx'
            
            return {
                'success': True,
                'content': content,
                'file_name': file_name,
                'rows_count': len(data)
            }
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }

    def _export_csv(self, data: List[Dict[str, Any]]) -> bytes:
        if not data:
            return b''
        
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)
        
        return output.getvalue().encode('utf-8-sig')

    def _export_xlsx(self, data: List[Dict[str, Any]]) -> bytes:
        import openpyxl
        from openpyxl.utils import get_column_letter
        
        workbook = openpyxl.Workbook()
        sheet = workbook.active
        sheet.title = 'Data'
        
        if not data:
            output = io.BytesIO()
            workbook.save(output)
            return output.getvalue()
        
        headers = list(data[0].keys())
        for col_num, header in enumerate(headers, 1):
            cell = sheet.cell(row=1, column=col_num, value=header)
            cell.font = openpyxl.styles.Font(bold=True)
        
        for row_num, row_data in enumerate(data, 2):
            for col_num, header in enumerate(headers, 1):
                value = row_data.get(header, '')
                if value is None:
                    value = ''
                sheet.cell(row=row_num, column=col_num, value=value)
        
        for col_num in range(1, len(headers) + 1):
            column_letter = get_column_letter(col_num)
            sheet.column_dimensions[column_letter].width = 20
        
        output = io.BytesIO()
        workbook.save(output)
        return output.getvalue()

    def _apply_filters(self, queryset, filters: Dict[str, Any]):
        if not filters:
            return queryset

        # UI присылает пустые строки для необязательных дат — нельзя передавать их в ORM.
        date_from = filters.get('date_from')
        date_to = filters.get('date_to')
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        if 'is_active' in filters and filters['is_active'] is not None and filters['is_active'] != '':
            queryset = queryset.filter(is_active=filters['is_active'])
        
        return queryset

    @abstractmethod
    def _get_data(self) -> List[Dict[str, Any]]:
        pass


class ObjectExporter(BaseExporter):
    def _get_data(self) -> List[Dict[str, Any]]:
        from apps.objects.models import Object
        
        queryset = Object.objects.filter(is_deleted=False).select_related(
            'object_type', 'responsible_user'
        )
        queryset = self._apply_filters(queryset, self.job.filters)
        
        data = []
        for obj in queryset:
            data.append({
                'Код': obj.code,
                'Наименование': obj.name,
                'Тип объекта': obj.object_type.name if obj.object_type else '',
                'Адрес': obj.address,
                'Описание': obj.description,
                'Начало гарантии': obj.warranty_start_date.strftime('%d.%m.%Y') if obj.warranty_start_date else '',
                'Окончание гарантии': obj.warranty_end_date.strftime('%d.%m.%Y') if obj.warranty_end_date else '',
                'Ответственный': obj.responsible_user.email if obj.responsible_user else '',
                'Активен': 'Да' if obj.is_active else 'Нет',
                'Дата создания': obj.created_at.strftime('%d.%m.%Y %H:%M'),
            })
        
        return data


class DefectExporter(BaseExporter):
    def _get_data(self) -> List[Dict[str, Any]]:
        from apps.defects.models import Defect
        
        queryset = Defect.objects.filter(is_deleted=False).select_related(
            'object', 'category', 'criticality', 'status',
            'assigned_contractor', 'created_by'
        )
        
        filters = self.job.filters
        if filters:
            if 'object_id' in filters:
                queryset = queryset.filter(object_id=filters['object_id'])
            if 'status_id' in filters:
                queryset = queryset.filter(status_id=filters['status_id'])
            if 'category_id' in filters:
                queryset = queryset.filter(category_id=filters['category_id'])
            if 'criticality_id' in filters:
                queryset = queryset.filter(criticality_id=filters['criticality_id'])
            if 'contractor_id' in filters:
                queryset = queryset.filter(assigned_contractor_id=filters['contractor_id'])
            if filters.get('date_from'):
                queryset = queryset.filter(created_at__gte=filters['date_from'])
            if filters.get('date_to'):
                queryset = queryset.filter(created_at__lte=filters['date_to'])
        
        data = []
        for defect in queryset:
            data.append({
                'Код': defect.code,
                'Объект': defect.object.name if defect.object else '',
                'Категория': defect.category.name if defect.category else '',
                'Критичность': defect.criticality.name if defect.criticality else '',
                'Статус': defect.status.name if defect.status else '',
                'Заголовок': defect.title,
                'Описание': defect.description,
                'Местоположение': defect.location,
                'Дата обнаружения': defect.detected_at.strftime('%d.%m.%Y') if defect.detected_at else '',
                'Срок реакции': defect.response_deadline.strftime('%d.%m.%Y') if defect.response_deadline else '',
                'Срок устранения': defect.resolution_deadline.strftime('%d.%m.%Y') if defect.resolution_deadline else '',
                'Подрядчик': defect.assigned_contractor.name if defect.assigned_contractor else '',
                'Создал': defect.created_by.email if defect.created_by else '',
                'Дата создания': defect.created_at.strftime('%d.%m.%Y %H:%M'),
            })
        
        return data


class InspectionExporter(BaseExporter):
    def _get_data(self) -> List[Dict[str, Any]]:
        from apps.inspections.models import Inspection

        queryset = Inspection.objects.filter(is_deleted=False).select_related(
            'object', 'status', 'created_by', 'completed_by'
        )

        filters = self.job.filters or {}
        if filters.get('date_from'):
            queryset = queryset.filter(created_at__gte=filters['date_from'])
        if filters.get('date_to'):
            queryset = queryset.filter(created_at__lte=filters['date_to'])

        data = []
        for row in queryset:
            data.append({
                'Код': row.code,
                'Объект': row.object.name if row.object else '',
                'Статус': row.status.name if row.status else '',
                'Тип осмотра': row.get_inspection_type_label(),
                'Название': row.title,
                'Описание': row.description,
                'Планируемая дата': row.planned_date.strftime('%d.%m.%Y') if row.planned_date else '',
                'Планируемое время': row.planned_time.strftime('%H:%M') if row.planned_time else '',
                'Факт. начало': row.actual_start.strftime('%d.%m.%Y %H:%M') if row.actual_start else '',
                'Факт. окончание': row.actual_end.strftime('%d.%m.%Y %H:%M') if row.actual_end else '',
                'Место': row.location,
                'Создал': row.created_by.email if row.created_by else '',
                'Завершил': row.completed_by.email if row.completed_by else '',
                'Итоги': row.result_summary,
                'Дата создания': row.created_at.strftime('%d.%m.%Y %H:%M'),
            })

        return data


class ContractorExporter(BaseExporter):
    def _get_data(self) -> List[Dict[str, Any]]:
        from apps.objects.models import Contractor
        
        queryset = Contractor.objects.all()
        queryset = self._apply_filters(queryset, self.job.filters)
        
        data = []
        for contractor in queryset:
            data.append({
                'Наименование': contractor.name,
                'ИНН': contractor.inn,
                'Контактное лицо': contractor.contact_person,
                'Email': contractor.contact_email,
                'Телефон': contractor.contact_phone,
                'Адрес': contractor.address,
                'Активен': 'Да' if contractor.is_active else 'Нет',
                'Дата создания': contractor.created_at.strftime('%d.%m.%Y %H:%M'),
            })
        
        return data


class UserExporter(BaseExporter):
    def _get_data(self) -> List[Dict[str, Any]]:
        from apps.users.models import User
        
        queryset = User.objects.all().prefetch_related('user_roles__role')
        
        filters = self.job.filters
        if filters:
            if 'is_active' in filters:
                queryset = queryset.filter(is_active=filters['is_active'])
            if 'is_verified' in filters:
                queryset = queryset.filter(is_verified=filters['is_verified'])
            if 'role' in filters:
                queryset = queryset.filter(user_roles__role__name=filters['role'])
        
        data = []
        for user in queryset:
            roles = ', '.join([ur.role.get_name_display() for ur in user.user_roles.all()])
            data.append({
                'Email': user.email,
                'Имя пользователя': user.username,
                'Имя': user.first_name,
                'Фамилия': user.last_name,
                'Телефон': user.phone or '',
                'Должность': user.position or '',
                'Организация': user.organization or '',
                'Роли': roles,
                'Активен': 'Да' if user.is_active else 'Нет',
                'Подтвержден': 'Да' if user.is_verified else 'Нет',
                'Дата создания': user.created_at.strftime('%d.%m.%Y %H:%M'),
                'Последний вход': user.last_login.strftime('%d.%m.%Y %H:%M') if user.last_login else '',
            })
        
        return data


class AuditExporter(BaseExporter):
    def _get_data(self) -> List[Dict[str, Any]]:
        from apps.adminpanel.models import AuditLog
        
        queryset = AuditLog.objects.all().select_related('user', 'entity_type')
        
        filters = self.job.filters
        if filters:
            if 'user_id' in filters:
                queryset = queryset.filter(user_id=filters['user_id'])
            if 'action' in filters:
                queryset = queryset.filter(action=filters['action'])
            if 'entity_type' in filters:
                queryset = queryset.filter(entity_type__model=filters['entity_type'].lower())
            if filters.get('date_from'):
                queryset = queryset.filter(created_at__gte=filters['date_from'])
            if filters.get('date_to'):
                queryset = queryset.filter(created_at__lte=filters['date_to'])
        
        data = []
        for log in queryset[:10000]:
            data.append({
                'Дата': log.created_at.strftime('%d.%m.%Y %H:%M:%S'),
                'Пользователь': log.user.email if log.user else 'Система',
                'Действие': log.get_action_display(),
                'Тип сущности': log.entity_type.model if log.entity_type else '',
                'ID сущности': log.entity_id,
                'Сущность': log.entity_repr,
                'IP-адрес': log.ip_address or '',
            })
        
        return data
