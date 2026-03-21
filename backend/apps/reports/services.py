import logging
from typing import Any, Dict, List, Optional
from datetime import date, datetime, timedelta
from django.utils import timezone
from django.db import transaction
from django.db.models import Count, Q, F
from django.contrib.contenttypes.models import ContentType
from django.core.files.base import ContentFile

from apps.defects.models import Defect, DefectStatus
from apps.objects.models import Object, Contractor
from apps.inspections.models import Inspection

from .models import Report, ReportType, ReportTemplate, Act, ActType
from .generators import XLSXGenerator, PDFGenerator, CSVGenerator
from .generators.pdf import ActPDFGenerator

logger = logging.getLogger(__name__)


class ReportService:
    DEFECTS_REPORT_CODE = 'DEFECTS_REGISTRY'
    STATUS_SUMMARY_CODE = 'STATUS_SUMMARY'
    CONTRACTOR_REPORT_CODE = 'CONTRACTOR_REPORT'
    OVERDUE_REPORT_CODE = 'OVERDUE_REPORT'
    OBJECT_REPORT_CODE = 'OBJECT_REPORT'
    WARRANTY_CASES_REPORT_CODE = 'WARRANTY_CASES_REPORT'
    WARRANTY_OVERDUE_REPORT_CODE = 'WARRANTY_OVERDUE_REPORT'
    CONTRACTOR_REWORK_REPORT_CODE = 'CONTRACTOR_REWORK_REPORT'

    DEFAULT_COLUMNS = {
        'defects': [
            {'field': 'code', 'label': 'Код', 'width': 15, 'type': 'text'},
            {'field': 'object_name', 'label': 'Объект', 'width': 25, 'type': 'text'},
            {'field': 'category_name', 'label': 'Категория', 'width': 20, 'type': 'text'},
            {'field': 'criticality_name', 'label': 'Критичность', 'width': 15, 'type': 'text'},
            {'field': 'status_name', 'label': 'Статус', 'width': 15, 'type': 'text'},
            {'field': 'title', 'label': 'Заголовок', 'width': 30, 'type': 'text'},
            {'field': 'contractor_name', 'label': 'Подрядчик', 'width': 20, 'type': 'text'},
            {'field': 'detected_at', 'label': 'Дата обнаружения', 'width': 15, 'type': 'date'},
            {'field': 'resolution_deadline', 'label': 'Срок устранения', 'width': 15, 'type': 'date'},
        ],
        'summary': [
            {'field': 'status_name', 'label': 'Статус', 'width': 25, 'type': 'text'},
            {'field': 'count', 'label': 'Количество', 'width': 15, 'type': 'number'},
            {'field': 'percentage', 'label': 'Процент', 'width': 15, 'type': 'text'},
        ],
        'contractor': [
            {'field': 'contractor_name', 'label': 'Подрядчик', 'width': 30, 'type': 'text'},
            {'field': 'total_defects', 'label': 'Всего дефектов', 'width': 15, 'type': 'number'},
            {'field': 'in_progress', 'label': 'В работе', 'width': 15, 'type': 'number'},
            {'field': 'resolved', 'label': 'Устранено', 'width': 15, 'type': 'number'},
            {'field': 'overdue', 'label': 'Просрочено', 'width': 15, 'type': 'number'},
            {'field': 'avg_resolution_days', 'label': 'Среднее время устранения (дней)', 'width': 25, 'type': 'number'},
        ],
        'overdue': [
            {'field': 'code', 'label': 'Код', 'width': 15, 'type': 'text'},
            {'field': 'object_name', 'label': 'Объект', 'width': 25, 'type': 'text'},
            {'field': 'title', 'label': 'Заголовок', 'width': 30, 'type': 'text'},
            {'field': 'contractor_name', 'label': 'Подрядчик', 'width': 20, 'type': 'text'},
            {'field': 'resolution_deadline', 'label': 'Срок устранения', 'width': 15, 'type': 'date'},
            {'field': 'overdue_days', 'label': 'Просрочено (дней)', 'width': 18, 'type': 'number'},
            {'field': 'criticality_name', 'label': 'Критичность', 'width': 15, 'type': 'text'},
        ],
        'warranty_cases': [
            {'field': 'code', 'label': 'Код', 'width': 15, 'type': 'text'},
            {'field': 'object_name', 'label': 'Объект', 'width': 25, 'type': 'text'},
            {'field': 'road_name', 'label': 'Дорога', 'width': 18, 'type': 'text'},
            {'field': 'km', 'label': 'Км', 'width': 10, 'type': 'text'},
            {'field': 'picket', 'label': 'Пикет', 'width': 10, 'type': 'text'},
            {'field': 'title', 'label': 'Описание', 'width': 28, 'type': 'text'},
            {'field': 'contractor_name', 'label': 'Подрядчик', 'width': 20, 'type': 'text'},
            {'field': 'status_name', 'label': 'Статус', 'width': 15, 'type': 'text'},
            {'field': 'detected_at', 'label': 'Дата обнаружения', 'width': 15, 'type': 'date'},
            {'field': 'resolution_deadline', 'label': 'Срок устранения', 'width': 15, 'type': 'date'},
        ],
        'contractor_rework': [
            {'field': 'contractor_name', 'label': 'Подрядчик', 'width': 30, 'type': 'text'},
            {'field': 'total_warranty_cases', 'label': 'Гарантийные случаи', 'width': 20, 'type': 'number'},
            {'field': 'repeat_cases', 'label': 'Повторные случаи', 'width': 18, 'type': 'number'},
            {'field': 'repeat_rate', 'label': 'Доля повторных, %', 'width': 18, 'type': 'number'},
            {'field': 'overdue', 'label': 'Просрочено', 'width': 12, 'type': 'number'},
            {'field': 'open_cases', 'label': 'Открыто', 'width': 12, 'type': 'number'},
        ],
    }

    def __init__(self):
        self.generators = {
            'XLSX': XLSXGenerator,
            'PDF': PDFGenerator,
            'CSV': CSVGenerator,
        }

    def _json_serializable_params(self, params: Dict[str, Any]) -> Dict[str, Any]:
        result = {}
        for k, v in params.items():
            if isinstance(v, date):
                result[k] = v.isoformat()
            elif isinstance(v, datetime):
                result[k] = v.isoformat()
            elif isinstance(v, dict):
                result[k] = self._json_serializable_params(v)
            elif isinstance(v, list):
                result[k] = [
                    x.isoformat() if isinstance(x, (date, datetime)) else x
                    for x in v
                ]
            else:
                result[k] = v
        return result

    def generate_defects_report(
        self,
        filters: Dict[str, Any],
        format: str,
        user
    ) -> Report:
        report_type = self._get_or_create_report_type(
            self.DEFECTS_REPORT_CODE,
            'Реестр дефектов'
        )
        return self._generate_report(
            report_type=report_type,
            filters=filters,
            format=format,
            user=user,
            data_fetcher=self._fetch_defects_data,
            columns=self.DEFAULT_COLUMNS['defects']
        )

    def generate_status_summary(
        self,
        filters: Dict[str, Any],
        format: str,
        user
    ) -> Report:
        report_type = self._get_or_create_report_type(
            self.STATUS_SUMMARY_CODE,
            'Сводка по статусам'
        )
        return self._generate_report(
            report_type=report_type,
            filters=filters,
            format=format,
            user=user,
            data_fetcher=self._fetch_status_summary_data,
            columns=self.DEFAULT_COLUMNS['summary']
        )

    def generate_contractor_report(
        self,
        contractor_id: Optional[str],
        filters: Dict[str, Any],
        format: str,
        user
    ) -> Report:
        report_type = self._get_or_create_report_type(
            self.CONTRACTOR_REPORT_CODE,
            'Отчет по подрядчикам'
        )
        filters['contractor_id'] = contractor_id
        return self._generate_report(
            report_type=report_type,
            filters=filters,
            format=format,
            user=user,
            data_fetcher=self._fetch_contractor_data,
            columns=self.DEFAULT_COLUMNS['contractor']
        )

    def generate_overdue_report(
        self,
        filters: Dict[str, Any],
        format: str,
        user
    ) -> Report:
        report_type = self._get_or_create_report_type(
            self.OVERDUE_REPORT_CODE,
            'Отчет по просрочкам'
        )
        return self._generate_report(
            report_type=report_type,
            filters=filters,
            format=format,
            user=user,
            data_fetcher=self._fetch_overdue_data,
            columns=self.DEFAULT_COLUMNS['overdue']
        )

    def generate_object_report(
        self,
        object_id: str,
        format: str,
        user
    ) -> Report:
        report_type = self._get_or_create_report_type(
            self.OBJECT_REPORT_CODE,
            'Отчет по объекту'
        )
        filters = {'object_id': object_id}
        return self._generate_report(
            report_type=report_type,
            filters=filters,
            format=format,
            user=user,
            data_fetcher=self._fetch_defects_data,
            columns=self.DEFAULT_COLUMNS['defects']
        )

    def generate_warranty_cases_report(
        self,
        filters: Dict[str, Any],
        format: str,
        user
    ) -> Report:
        report_type = self._get_or_create_report_type(
            self.WARRANTY_CASES_REPORT_CODE,
            'Реестр гарантийных случаев'
        )
        filters = {**filters, 'warranty_scope': True}
        return self._generate_report(
            report_type=report_type,
            filters=filters,
            format=format,
            user=user,
            data_fetcher=self._fetch_warranty_cases_data,
            columns=self.DEFAULT_COLUMNS['warranty_cases']
        )

    def generate_warranty_overdue_report(
        self,
        filters: Dict[str, Any],
        format: str,
        user
    ) -> Report:
        report_type = self._get_or_create_report_type(
            self.WARRANTY_OVERDUE_REPORT_CODE,
            'Просрочки по гарантийным случаям'
        )
        filters = {**filters, 'warranty_scope': True}
        return self._generate_report(
            report_type=report_type,
            filters=filters,
            format=format,
            user=user,
            data_fetcher=self._fetch_warranty_overdue_data,
            columns=self.DEFAULT_COLUMNS['warranty_cases']
        )

    def generate_contractor_rework_report(
        self,
        filters: Dict[str, Any],
        format: str,
        user
    ) -> Report:
        report_type = self._get_or_create_report_type(
            self.CONTRACTOR_REWORK_REPORT_CODE,
            'Рейтинг подрядчиков по повторным дефектам'
        )
        filters = {**filters, 'warranty_scope': True}
        return self._generate_report(
            report_type=report_type,
            filters=filters,
            format=format,
            user=user,
            data_fetcher=self._fetch_contractor_rework_data,
            columns=self.DEFAULT_COLUMNS['contractor_rework']
        )

    def get_report_status(self, report_id: str) -> Dict[str, Any]:
        try:
            report = Report.objects.get(id=report_id)
            return {
                'id': str(report.id),
                'code': report.code,
                'status': report.status,
                'error_message': report.error_message,
                'completed_at': report.completed_at,
                'file_size': report.file_size,
            }
        except Report.DoesNotExist:
            return {'error': 'Report not found'}

    def download_report(self, report_id: str, user) -> Optional[Report]:
        try:
            report = Report.objects.get(
                id=report_id,
                created_by=user,
                status=Report.Status.COMPLETED
            )
            return report
        except Report.DoesNotExist:
            return None

    @transaction.atomic
    def _generate_report(
        self,
        report_type: ReportType,
        filters: Dict[str, Any],
        format: str,
        user,
        data_fetcher,
        columns: List[Dict]
    ) -> Report:
        json_params = self._json_serializable_params(filters)
        report = Report.objects.create(
            code=Report.generate_code(),
            report_type=report_type,
            format=format.upper(),
            parameters=json_params,
            status=Report.Status.GENERATING,
            created_by=user,
            expires_at=timezone.now() + timedelta(days=7)
        )

        try:
            data = data_fetcher(filters)
            config = {'columns': columns}

            generator_class = self.generators.get(format.upper())
            if not generator_class:
                raise ValueError(f'Unsupported format: {format}')

            generator = generator_class(title=report_type.name, config=config)
            file_content = generator.generate(data)

            filename = f'{report.code}.{generator.get_file_extension()}'
            report.file.save(filename, ContentFile(file_content.read()))
            report.file_size = report.file.size
            report.status = Report.Status.COMPLETED
            report.completed_at = timezone.now()
            report.save()

        except Exception as e:
            logger.exception(f'Error generating report {report.code}')
            report.status = Report.Status.FAILED
            report.error_message = str(e)
            report.save()

        return report

    def _get_or_create_report_type(self, code: str, name: str) -> ReportType:
        report_type, _ = ReportType.objects.get_or_create(
            code=code,
            defaults={
                'name': name,
                'available_formats': ['xlsx', 'pdf', 'csv'],
                'default_format': 'xlsx',
            }
        )
        return report_type

    def _fetch_defects_data(self, filters: Dict[str, Any]) -> List[Dict]:
        queryset = Defect.objects.filter(is_deleted=False).select_related(
            'object', 'category', 'criticality', 'status', 'assigned_contractor'
        )

        if filters.get('object_id'):
            queryset = queryset.filter(object_id=filters['object_id'])
        if filters.get('status_id'):
            queryset = queryset.filter(status_id=filters['status_id'])
        if filters.get('contractor_id'):
            queryset = queryset.filter(assigned_contractor_id=filters['contractor_id'])
        if filters.get('date_from'):
            queryset = queryset.filter(detected_at__gte=filters['date_from'])
        if filters.get('date_to'):
            queryset = queryset.filter(detected_at__lte=filters['date_to'])
        if filters.get('criticality_id'):
            queryset = queryset.filter(criticality_id=filters['criticality_id'])
        if filters.get('warranty_scope'):
            queryset = queryset.filter(
                object__warranty_start_date__isnull=False,
                object__warranty_end_date__isnull=False,
            ).filter(
                object__warranty_start_date__lte=F('detected_at'),
                object__warranty_end_date__gte=F('detected_at'),
            )

        data = []
        for defect in queryset:
            data.append({
                'code': defect.code,
                'object_name': defect.object.name,
                'category_name': defect.category.name,
                'criticality_name': defect.criticality.name,
                'status_name': defect.status.name,
                'title': defect.title,
                'contractor_name': defect.assigned_contractor.name if defect.assigned_contractor else '',
                'detected_at': defect.detected_at,
                'resolution_deadline': defect.resolution_deadline,
            })
        return data

    def _fetch_status_summary_data(self, filters: Dict[str, Any]) -> List[Dict]:
        queryset = Defect.objects.filter(is_deleted=False)

        if filters.get('object_id'):
            queryset = queryset.filter(object_id=filters['object_id'])
        if filters.get('date_from'):
            queryset = queryset.filter(detected_at__gte=filters['date_from'])
        if filters.get('date_to'):
            queryset = queryset.filter(detected_at__lte=filters['date_to'])

        total = queryset.count()
        summary = queryset.values('status__name').annotate(
            count=Count('id')
        ).order_by('status__order')

        data = []
        for item in summary:
            percentage = (item['count'] / total * 100) if total > 0 else 0
            data.append({
                'status_name': item['status__name'],
                'count': item['count'],
                'percentage': f'{percentage:.1f}%',
            })
        return data

    def _fetch_contractor_data(self, filters: Dict[str, Any]) -> List[Dict]:
        today = timezone.now().date()

        if filters.get('contractor_id'):
            contractors = Contractor.objects.filter(id=filters['contractor_id'])
        else:
            contractors = Contractor.objects.filter(is_active=True)

        data = []
        for contractor in contractors:
            defects = Defect.objects.filter(
                assigned_contractor=contractor,
                is_deleted=False
            )

            if filters.get('object_id'):
                defects = defects.filter(object_id=filters['object_id'])

            total = defects.count()
            in_progress = defects.filter(
                status__code__in=['ASSIGNED', 'IN_PROGRESS']
            ).count()
            resolved = defects.filter(status__is_final=True).count()
            overdue = defects.filter(
                resolution_deadline__lt=today,
                status__is_final=False
            ).count()

            data.append({
                'contractor_name': contractor.name,
                'total_defects': total,
                'in_progress': in_progress,
                'resolved': resolved,
                'overdue': overdue,
                'avg_resolution_days': 0,
            })
        return data

    def _fetch_overdue_data(self, filters: Dict[str, Any]) -> List[Dict]:
        today = timezone.now().date()

        queryset = Defect.objects.filter(
            is_deleted=False,
            resolution_deadline__lt=today,
            status__is_final=False
        ).select_related(
            'object', 'criticality', 'assigned_contractor'
        ).order_by('-resolution_deadline')

        if filters.get('object_id'):
            queryset = queryset.filter(object_id=filters['object_id'])
        if filters.get('contractor_id'):
            queryset = queryset.filter(assigned_contractor_id=filters['contractor_id'])

        data = []
        for defect in queryset:
            overdue_days = (today - defect.resolution_deadline).days
            data.append({
                'code': defect.code,
                'object_name': defect.object.name,
                'title': defect.title,
                'contractor_name': defect.assigned_contractor.name if defect.assigned_contractor else '',
                'resolution_deadline': defect.resolution_deadline,
                'overdue_days': overdue_days,
                'criticality_name': defect.criticality.name,
            })
        return data

    def _extract_road_data(self, road_address: Optional[Dict[str, Any]]) -> Dict[str, Any]:
        payload = road_address or {}
        return {
            'road_name': payload.get('road_name', ''),
            'km': payload.get('km', ''),
            'picket': payload.get('picket', ''),
            'direction': payload.get('direction', ''),
        }

    def _fetch_warranty_cases_data(self, filters: Dict[str, Any]) -> List[Dict]:
        queryset = Defect.objects.filter(
            is_deleted=False,
            process_type='WARRANTY',
        ).select_related(
            'object', 'category', 'criticality', 'status', 'assigned_contractor'
        ).order_by('-detected_at')

        if filters.get('object_id'):
            queryset = queryset.filter(object_id=filters['object_id'])
        if filters.get('contractor_id'):
            queryset = queryset.filter(assigned_contractor_id=filters['contractor_id'])
        if filters.get('date_from'):
            queryset = queryset.filter(detected_at__gte=filters['date_from'])
        if filters.get('date_to'):
            queryset = queryset.filter(detected_at__lte=filters['date_to'])

        data = []
        for defect in queryset:
            road_data = self._extract_road_data(defect.road_address)
            data.append({
                'code': defect.code,
                'object_name': defect.object.name,
                'road_name': road_data['road_name'],
                'km': road_data['km'],
                'picket': road_data['picket'],
                'title': defect.title,
                'contractor_name': defect.assigned_contractor.name if defect.assigned_contractor else '',
                'status_name': defect.status.name,
                'detected_at': defect.detected_at,
                'resolution_deadline': defect.resolution_deadline,
            })
        return data

    def _fetch_warranty_overdue_data(self, filters: Dict[str, Any]) -> List[Dict]:
        today = timezone.now().date()
        queryset = Defect.objects.filter(
            is_deleted=False,
            process_type='WARRANTY',
            resolution_deadline__lt=today,
            status__is_final=False,
        ).select_related(
            'object', 'status', 'assigned_contractor'
        ).order_by('-resolution_deadline')

        if filters.get('object_id'):
            queryset = queryset.filter(object_id=filters['object_id'])
        if filters.get('contractor_id'):
            queryset = queryset.filter(assigned_contractor_id=filters['contractor_id'])

        data = []
        for defect in queryset:
            road_data = self._extract_road_data(defect.road_address)
            data.append({
                'code': defect.code,
                'object_name': defect.object.name,
                'road_name': road_data['road_name'],
                'km': road_data['km'],
                'picket': road_data['picket'],
                'title': defect.title,
                'contractor_name': defect.assigned_contractor.name if defect.assigned_contractor else '',
                'status_name': defect.status.name,
                'detected_at': defect.detected_at,
                'resolution_deadline': defect.resolution_deadline,
            })
        return data

    def _fetch_contractor_rework_data(self, filters: Dict[str, Any]) -> List[Dict]:
        today = timezone.now().date()
        queryset = Defect.objects.filter(
            is_deleted=False,
            process_type='WARRANTY',
            assigned_contractor__isnull=False
        ).select_related('assigned_contractor').order_by('assigned_contractor_id')

        if filters.get('object_id'):
            queryset = queryset.filter(object_id=filters['object_id'])
        if filters.get('contractor_id'):
            queryset = queryset.filter(assigned_contractor_id=filters['contractor_id'])
        if filters.get('date_from'):
            queryset = queryset.filter(detected_at__gte=filters['date_from'])
        if filters.get('date_to'):
            queryset = queryset.filter(detected_at__lte=filters['date_to'])

        by_contractor: Dict[int, Dict[str, Any]] = {}
        footprint_counts: Dict[str, int] = {}

        for defect in queryset:
            contractor = defect.assigned_contractor
            if not contractor:
                continue
            if contractor.id not in by_contractor:
                by_contractor[contractor.id] = {
                    'contractor_name': contractor.name,
                    'total_warranty_cases': 0,
                    'repeat_cases': 0,
                    'overdue': 0,
                    'open_cases': 0,
                }
            row = by_contractor[contractor.id]
            row['total_warranty_cases'] += 1
            if defect.resolution_deadline and defect.resolution_deadline < today and not defect.status.is_final:
                row['overdue'] += 1
            if not defect.status.is_final:
                row['open_cases'] += 1

            road = self._extract_road_data(defect.road_address)
            footprint = f"{defect.object_id}:{defect.category_id}:{road['road_name']}:{road['km']}:{road['picket']}"
            footprint_counts[footprint] = footprint_counts.get(footprint, 0) + 1

        for defect in queryset:
            contractor = defect.assigned_contractor
            if not contractor or contractor.id not in by_contractor:
                continue
            road = self._extract_road_data(defect.road_address)
            footprint = f"{defect.object_id}:{defect.category_id}:{road['road_name']}:{road['km']}:{road['picket']}"
            if footprint_counts.get(footprint, 0) > 1:
                by_contractor[contractor.id]['repeat_cases'] += 1

        result = []
        for row in by_contractor.values():
            total = row['total_warranty_cases']
            repeat = row['repeat_cases']
            row['repeat_rate'] = round((repeat / total) * 100, 1) if total else 0
            result.append(row)

        result.sort(key=lambda item: (item['repeat_cases'], item['overdue']), reverse=True)
        return result


class ActService:
    def __init__(self):
        self.pdf_generator = ActPDFGenerator

    def generate_inspection_act(self, inspection: Inspection, user) -> Act:
        act_type = self._get_or_create_act_type(
            ActType.Code.INSPECTION_ACT,
            'Акт осмотра'
        )

        act_data = self._prepare_inspection_act_data(inspection)
        generator = self.pdf_generator(
            title='Акт осмотра',
            template_name='reports/inspection_act.html'
        )

        file_content = generator.generate_act(act_data)
        content_type = ContentType.objects.get_for_model(Inspection)

        act = Act.objects.create(
            act_type=act_type,
            act_number=Act.generate_act_number(act_type),
            act_date=timezone.now().date(),
            related_object_type=content_type,
            related_object_id=inspection.id,
            created_by=user
        )

        filename = f'{act.act_number}.pdf'
        act.file.save(filename, ContentFile(file_content.read()))
        act.file_size = act.file.size
        act.save()

        return act

    def generate_resolution_act(self, defect: Defect, user) -> Act:
        act_type = self._get_or_create_act_type(
            ActType.Code.RESOLUTION_ACT,
            'Акт устранения'
        )

        act_data = self._prepare_resolution_act_data(defect)
        generator = self.pdf_generator(
            title='Акт устранения дефекта',
            template_name='reports/resolution_act.html'
        )

        file_content = generator.generate_act(act_data)
        content_type = ContentType.objects.get_for_model(Defect)

        act = Act.objects.create(
            act_type=act_type,
            act_number=Act.generate_act_number(act_type),
            act_date=timezone.now().date(),
            related_object_type=content_type,
            related_object_id=defect.id,
            created_by=user
        )

        filename = f'{act.act_number}.pdf'
        act.file.save(filename, ContentFile(file_content.read()))
        act.file_size = act.file.size
        act.save()

        return act

    def get_next_act_number(self, act_type: ActType) -> str:
        return Act.generate_act_number(act_type)

    def _get_or_create_act_type(self, code: str, name: str) -> ActType:
        act_type, _ = ActType.objects.get_or_create(
            code=code,
            defaults={
                'name': name,
                'template_file': f'reports/{code.lower()}.html',
            }
        )
        return act_type

    def _prepare_inspection_act_data(self, inspection: Inspection) -> Dict[str, Any]:
        participants = inspection.participants.select_related('user', 'contractor').all()
        defects = inspection.inspection_defects.select_related('defect').all()
        road_address = inspection.road_address or {}

        return {
            'inspection_code': inspection.code,
            'inspection_date': inspection.planned_date,
            'object_name': inspection.object.name,
            'object_address': inspection.object.address,
            'inspection_type': inspection.get_inspection_type_label(),
            'title': inspection.title,
            'description': inspection.description,
            'location': inspection.location,
            'road_name': road_address.get('road_name', ''),
            'road_km': road_address.get('km', ''),
            'road_picket': road_address.get('picket', ''),
            'road_direction': road_address.get('direction', ''),
            'result_summary': inspection.result_summary,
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
            'created_by': inspection.created_by.get_full_name(),
        }

    def _prepare_resolution_act_data(self, defect: Defect) -> Dict[str, Any]:
        road_address = defect.road_address or {}
        return {
            'defect_code': defect.code,
            'defect_title': defect.title,
            'defect_description': defect.description,
            'object_name': defect.object.name,
            'object_address': defect.object.address,
            'road_name': road_address.get('road_name', ''),
            'road_km': road_address.get('km', ''),
            'road_picket': road_address.get('picket', ''),
            'road_direction': road_address.get('direction', ''),
            'category_name': defect.category.name,
            'criticality_name': defect.criticality.name,
            'detected_at': defect.detected_at,
            'resolution_deadline': defect.resolution_deadline,
            'contractor_name': defect.assigned_contractor.name if defect.assigned_contractor else '',
            'location': defect.location,
            'is_warranty_case': defect.is_warranty_case,
            'warranty_basis': (
                f"Гарантийный период объекта: {defect.object.warranty_start_date} - {defect.object.warranty_end_date}"
                if defect.is_warranty_case and defect.object.warranty_start_date and defect.object.warranty_end_date
                else ''
            ),
        }
