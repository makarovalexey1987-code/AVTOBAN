from typing import Dict, Any, List, Optional
from datetime import date, timedelta
from collections import defaultdict
from django.db.models import Count, Avg, F, Q, Sum, Case, When, IntegerField
from django.db.models.functions import TruncDay, TruncWeek, TruncMonth
from django.utils import timezone

from apps.defects.models import Defect, DefectStatus, DefectCategory, DefectCriticality, StatusHistory
from apps.defects.repositories import DefectRepository
from apps.objects.models import Object, Contractor
from apps.inspections.models import Inspection, InspectionStatus
from .cache import CacheService
from .models import DashboardWidget, UserDashboard


class AnalyticsService:
    def __init__(self):
        self.cache = CacheService

    def _get_base_queryset(self, filters: Dict[str, Any]):
        queryset = Defect.objects.filter(is_deleted=False)

        if filters.get('date_from'):
            queryset = queryset.filter(created_at__date__gte=filters['date_from'])
        if filters.get('date_to'):
            queryset = queryset.filter(created_at__date__lte=filters['date_to'])
        if filters.get('object_id'):
            queryset = queryset.filter(object_id=filters['object_id'])
        if filters.get('object_type_id'):
            queryset = queryset.filter(object__object_type_id=filters['object_type_id'])
        if filters.get('contractor_id'):
            queryset = queryset.filter(assigned_contractor_id=filters['contractor_id'])
        if filters.get('category_id'):
            queryset = queryset.filter(category_id=filters['category_id'])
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

        return queryset

    def _get_period_trunc(self, period: str):
        period_map = {
            'day': TruncDay,
            'week': TruncWeek,
            'month': TruncMonth,
        }
        return period_map.get(period, TruncDay)

    def _defect_to_summary(self, defect, today: date) -> Dict[str, Any]:
        """Преобразует дефект в формат DefectSummary для виджетов."""
        deadline = defect.resolution_deadline or defect.response_deadline
        days_overdue = None
        if deadline and defect.status and not defect.status.is_final and deadline < today:
            days_overdue = (today - deadline).days

        return {
            'id': defect.id,
            'code': defect.code,
            'title': defect.title or '',
            'object_name': defect.object.name if defect.object else '',
            'criticality': defect.criticality.name if defect.criticality else '',
            'criticality_color': defect.criticality.color if defect.criticality else '#6B7280',
            'deadline': deadline.isoformat() if deadline else None,
            'days_overdue': days_overdue,
        }

    def _get_recent_activity(self, limit: int = 20) -> List[Dict[str, Any]]:
        """Собирает последнюю активность из дефектов, истории статусов и осмотров."""
        result = []
        today = timezone.now()

        # События создания дефектов
        for defect in Defect.objects.filter(is_deleted=False).order_by('-created_at')[:limit]:
            result.append({
                'id': defect.id,
                'type': 'defect_created',
                'description': f'Создан дефект {defect.code}: {defect.title or "без названия"}',
                'created_at': defect.created_at.isoformat(),
                '_sort': defect.created_at,
            })

        # События из истории статусов
        for hist in StatusHistory.objects.select_related(
            'defect', 'to_status', 'changed_by'
        ).order_by('-created_at')[:limit * 2]:
            defect = hist.defect
            user_name = hist.changed_by.get_full_name() or hist.changed_by.username if hist.changed_by else 'Система'
            if hist.to_status and hist.to_status.code == 'CLOSED':
                result.append({
                    'id': hist.id,
                    'type': 'defect_closed',
                    'description': f'Дефект {defect.code} закрыт ({user_name})',
                    'created_at': hist.created_at.isoformat(),
                    '_sort': hist.created_at,
                })
            else:
                to_name = hist.to_status.name if hist.to_status else ''
                result.append({
                    'id': hist.id,
                    'type': 'status_changed',
                    'description': f'Дефект {defect.code}: статус изменён на {to_name}',
                    'created_at': hist.created_at.isoformat(),
                    '_sort': hist.created_at,
                })

        # Завершённые осмотры
        try:
            completed_code = InspectionStatus.StatusCode.COMPLETED
        except AttributeError:
            completed_code = 'COMPLETED'
        for insp in Inspection.objects.filter(
            status__code=completed_code, is_deleted=False
        ).select_related('object').order_by('-actual_end', '-updated_at')[:limit]:
            dt = insp.actual_end or insp.updated_at
            if dt:
                result.append({
                    'id': insp.id,
                    'type': 'inspection_completed',
                    'description': f'Осмотр {insp.code} завершён ({insp.object.name if insp.object else ""})',
                    'created_at': dt.isoformat(),
                    '_sort': dt,
                })

        # Сортируем по дате и убираем _sort, ограничиваем
        result.sort(key=lambda x: x['_sort'], reverse=True)
        for item in result[:limit]:
            del item['_sort']
            item['id'] = str(item['id'])
        return result[:limit]

    def get_dashboard_data(self, user, filters: Dict[str, Any]) -> Dict[str, Any]:
        def generate():
            queryset = self._get_base_queryset(filters)
            today = date.today()

            total_count = queryset.count()
            status_distribution = self.get_status_distribution(filters)
            status_summary = [
                {
                    'status': item['name'],
                    'count': item['count'],
                    'color': item.get('color', '#6B7280'),
                }
                for item in status_distribution
            ]

            overdue_qs = DefectRepository.get_overdue()
            overdue_qs = self._apply_filters_to_queryset(overdue_qs, filters)
            overdue_count = overdue_qs.count()
            overdue_defects = [
                self._defect_to_summary(d, today)
                for d in overdue_qs.order_by('-response_deadline')[:10]
            ]
            for d in overdue_defects:
                d['id'] = str(d['id'])

            awaiting_qs = DefectRepository.get_awaiting_response()
            awaiting_qs = self._apply_filters_to_queryset(awaiting_qs, filters)
            awaiting_response_count = awaiting_qs.count()
            awaiting_response = [
                self._defect_to_summary(d, today)
                for d in awaiting_qs.order_by('-created_at')[:10]
            ]
            for d in awaiting_response:
                d['id'] = str(d['id'])

            on_review_qs = queryset.filter(status__code='ON_REVIEW')
            on_review_count = on_review_qs.count()
            on_review = [
                self._defect_to_summary(d, today)
                for d in on_review_qs.order_by('-created_at')[:10]
            ]
            for d in on_review:
                d['id'] = str(d['id'])

            recent_activity = self._get_recent_activity(20)

            total_objects = Object.objects.filter(is_deleted=False, is_active=True).count()
            total_inspections = Inspection.objects.filter(is_deleted=False).count()

            return {
                'total_defects': total_count,
                'status_counts': dict((item['code'], item['count']) for item in status_distribution),
                'status_summary': status_summary,
                'overdue_count': overdue_count,
                'overdue_defects': overdue_defects,
                'awaiting_response_count': awaiting_response_count,
                'awaiting_response': awaiting_response,
                'on_review_count': on_review_count,
                'on_review': on_review,
                'recent_activity': recent_activity,
                'total_objects': total_objects,
                'total_inspections': total_inspections,
            }

        return self.cache.get_cached('dashboard_v2', generate, filters=filters)

    def _apply_filters_to_queryset(self, queryset, filters: Dict[str, Any]):
        """Применяет фильтры дат и object_id к queryset дефектов."""
        if filters.get('date_from'):
            queryset = queryset.filter(created_at__date__gte=filters['date_from'])
        if filters.get('date_to'):
            queryset = queryset.filter(created_at__date__lte=filters['date_to'])
        if filters.get('object_id'):
            queryset = queryset.filter(object_id=filters['object_id'])
        return queryset

    def get_defects_dynamics(self, filters: Dict[str, Any], period: str = 'day') -> List[Dict[str, Any]]:
        def generate():
            queryset = self._get_base_queryset(filters)
            trunc_func = self._get_period_trunc(period)

            dynamics = (
                queryset
                .annotate(period=trunc_func('created_at'))
                .values('period')
                .annotate(
                    created=Count('id'),
                    closed=Count('id', filter=Q(status__is_final=True))
                )
                .order_by('period')
            )

            return [
                {
                    'period': item['period'].isoformat() if item['period'] else None,
                    'created': item['created'],
                    'closed': item['closed'],
                }
                for item in dynamics
            ]

        return self.cache.get_cached(f'dynamics_v2_{period}', generate, filters=filters)

    def get_status_distribution(self, filters: Dict[str, Any]) -> List[Dict[str, Any]]:
        def generate():
            queryset = self._get_base_queryset(filters)

            distribution = (
                queryset
                .values('status__id', 'status__name', 'status__code', 'status__color')
                .annotate(count=Count('id'))
                .order_by('status__order')
            )

            total = sum(item['count'] for item in distribution)

            return [
                {
                    'id': str(item['status__id']),
                    'name': item['status__name'],
                    'code': item['status__code'],
                    'color': item['status__color'],
                    'count': item['count'],
                    'percentage': round(item['count'] / total * 100, 1) if total > 0 else 0,
                }
                for item in distribution
            ]

        return self.cache.get_cached('status_distribution_v2', generate, filters=filters)

    def get_category_distribution(self, filters: Dict[str, Any]) -> List[Dict[str, Any]]:
        def generate():
            queryset = self._get_base_queryset(filters)

            distribution = (
                queryset
                .values('category__id', 'category__name', 'category__code')
                .annotate(count=Count('id'))
                .order_by('-count')
            )

            total = sum(item['count'] for item in distribution)

            return [
                {
                    'id': str(item['category__id']),
                    'name': item['category__name'],
                    'code': item['category__code'],
                    'count': item['count'],
                    'percentage': round(item['count'] / total * 100, 1) if total > 0 else 0,
                }
                for item in distribution
            ]

        return self.cache.get_cached('category_distribution', generate, filters=filters)

    def get_criticality_distribution(self, filters: Dict[str, Any]) -> List[Dict[str, Any]]:
        def generate():
            queryset = self._get_base_queryset(filters)

            distribution = (
                queryset
                .values('criticality__id', 'criticality__name', 'criticality__code', 'criticality__color')
                .annotate(count=Count('id'))
                .order_by('criticality__level')
            )

            total = sum(item['count'] for item in distribution)

            return [
                {
                    'id': str(item['criticality__id']),
                    'name': item['criticality__name'],
                    'code': item['criticality__code'],
                    'color': item['criticality__color'],
                    'count': item['count'],
                    'percentage': round(item['count'] / total * 100, 1) if total > 0 else 0,
                }
                for item in distribution
            ]

        return self.cache.get_cached('criticality_distribution', generate, filters=filters)

    def get_top_problematic_objects(self, filters: Dict[str, Any], limit: int = 10) -> List[Dict[str, Any]]:
        def generate():
            queryset = self._get_base_queryset(filters)
            today = date.today()

            objects_data = (
                queryset
                .values('object__id', 'object__name', 'object__code')
                .annotate(
                    total_defects=Count('id'),
                    open_defects=Count('id', filter=Q(status__is_final=False)),
                    overdue_defects=Count(
                        'id',
                        filter=Q(resolution_deadline__lt=today, status__is_final=False)
                    ),
                    critical_defects=Count(
                        'id',
                        filter=Q(criticality__level__gte=3)
                    )
                )
                .order_by('-total_defects')[:limit]
            )

            return [
                {
                    'id': str(item['object__id']),
                    'name': item['object__name'],
                    'code': item['object__code'],
                    'total_defects': item['total_defects'],
                    'open_defects': item['open_defects'],
                    'overdue_defects': item['overdue_defects'],
                    'critical_defects': item['critical_defects'],
                }
                for item in objects_data
            ]

        return self.cache.get_cached(f'top_objects_{limit}', generate, filters=filters)

    def get_contractor_efficiency(self, filters: Dict[str, Any]) -> List[Dict[str, Any]]:
        def generate():
            queryset = self._get_base_queryset(filters).filter(assigned_contractor__isnull=False)
            today = date.today()

            contractors_data = (
                queryset
                .values('assigned_contractor__id', 'assigned_contractor__name')
                .annotate(
                    total_assigned=Count('id'),
                    completed=Count('id', filter=Q(status__is_final=True)),
                    in_progress=Count('id', filter=Q(status__code='IN_PROGRESS')),
                    overdue=Count(
                        'id',
                        filter=Q(resolution_deadline__lt=today, status__is_final=False)
                    ),
                )
                .order_by('-total_assigned')
            )

            result = []
            for item in contractors_data:
                total = item['total_assigned']
                completed = item['completed']
                completion_rate = round(completed / total * 100, 1) if total > 0 else 0

                result.append({
                    'id': str(item['assigned_contractor__id']),
                    'name': item['assigned_contractor__name'],
                    'total_assigned': total,
                    'completed': completed,
                    'in_progress': item['in_progress'],
                    'overdue': item['overdue'],
                    'completion_rate': completion_rate,
                })

            return result

        return self.cache.get_cached('contractor_efficiency', generate, filters=filters)

    def get_sla_compliance(self, filters: Dict[str, Any]) -> Dict[str, Any]:
        def generate():
            queryset = self._get_base_queryset(filters)
            today = date.today()

            total = queryset.count()
            if total == 0:
                return {
                    'total': 0,
                    'on_time': 0,
                    'overdue': 0,
                    'compliance_rate': 0,
                    'response_compliance': 0,
                    'resolution_compliance': 0,
                }

            with_deadline = queryset.filter(resolution_deadline__isnull=False)
            total_with_deadline = with_deadline.count()

            overdue = with_deadline.filter(
                resolution_deadline__lt=today,
                status__is_final=False
            ).count()

            completed_on_time = with_deadline.filter(
                status__is_final=True,
                updated_at__date__lte=F('resolution_deadline')
            ).count()

            completed_total = with_deadline.filter(status__is_final=True).count()

            response_overdue = queryset.filter(
                response_deadline__isnull=False,
                response_deadline__lt=today,
                status__code='ASSIGNED'
            ).count()

            response_total = queryset.filter(response_deadline__isnull=False).count()

            return {
                'total': total_with_deadline,
                'on_time': completed_on_time,
                'overdue': overdue,
                'compliance_rate': round(
                    completed_on_time / completed_total * 100, 1
                ) if completed_total > 0 else 0,
                'response_compliance': round(
                    (response_total - response_overdue) / response_total * 100, 1
                ) if response_total > 0 else 0,
                'resolution_compliance': round(
                    (total_with_deadline - overdue) / total_with_deadline * 100, 1
                ) if total_with_deadline > 0 else 0,
            }

        return self.cache.get_cached('sla_compliance', generate, filters=filters)

    def get_response_time_stats(self, filters: Dict[str, Any]) -> Dict[str, Any]:
        def generate():
            queryset = self._get_base_queryset(filters)

            response_times = []
            defects_with_response = queryset.filter(
                status_history__to_status__code='IN_PROGRESS'
            ).distinct()

            for defect in defects_with_response:
                first_response = defect.status_history.filter(
                    to_status__code='IN_PROGRESS'
                ).order_by('created_at').first()

                if first_response:
                    delta = (first_response.created_at.date() - defect.created_at.date()).days
                    response_times.append(delta)

            if not response_times:
                return {
                    'average_days': 0,
                    'min_days': 0,
                    'max_days': 0,
                    'median_days': 0,
                    'total_count': 0,
                }

            response_times.sort()
            count = len(response_times)
            median_idx = count // 2

            return {
                'average_days': round(sum(response_times) / count, 1),
                'min_days': min(response_times),
                'max_days': max(response_times),
                'median_days': response_times[median_idx],
                'total_count': count,
            }

        return self.cache.get_cached('response_time_stats', generate, filters=filters)

    def get_resolution_time_stats(self, filters: Dict[str, Any]) -> Dict[str, Any]:
        def generate():
            queryset = self._get_base_queryset(filters)

            resolution_times = []
            closed_defects = queryset.filter(status__is_final=True)

            for defect in closed_defects:
                delta = (defect.updated_at.date() - defect.created_at.date()).days
                resolution_times.append(delta)

            if not resolution_times:
                return {
                    'average_days': 0,
                    'min_days': 0,
                    'max_days': 0,
                    'median_days': 0,
                    'total_count': 0,
                }

            resolution_times.sort()
            count = len(resolution_times)
            median_idx = count // 2

            return {
                'average_days': round(sum(resolution_times) / count, 1),
                'min_days': min(resolution_times),
                'max_days': max(resolution_times),
                'median_days': resolution_times[median_idx],
                'total_count': count,
            }

        return self.cache.get_cached('resolution_time_stats', generate, filters=filters)

    def get_inspector_workload(self, filters: Dict[str, Any]) -> List[Dict[str, Any]]:
        def generate():
            queryset = self._get_base_queryset(filters)

            inspectors_data = (
                queryset
                .values('created_by__id', 'created_by__email', 'created_by__first_name', 'created_by__last_name')
                .annotate(
                    created_count=Count('id'),
                    open_count=Count('id', filter=Q(status__is_final=False)),
                    closed_count=Count('id', filter=Q(status__is_final=True)),
                )
                .order_by('-created_count')
            )

            return [
                {
                    'id': str(item['created_by__id']),
                    'email': item['created_by__email'],
                    'full_name': f"{item['created_by__first_name'] or ''} {item['created_by__last_name'] or ''}".strip() or item['created_by__email'],
                    'created_count': item['created_count'],
                    'open_count': item['open_count'],
                    'closed_count': item['closed_count'],
                }
                for item in inspectors_data
            ]

        return self.cache.get_cached('inspector_workload', generate, filters=filters)

    def get_trends(self, filters: Dict[str, Any]) -> Dict[str, Any]:
        def generate():
            date_from = filters.get('date_from')
            date_to = filters.get('date_to')

            if not date_from or not date_to:
                date_to = date.today()
                date_from = date_to - timedelta(days=30)

            period_length = (date_to - date_from).days
            prev_date_to = date_from - timedelta(days=1)
            prev_date_from = prev_date_to - timedelta(days=period_length)

            current_filters = {**filters, 'date_from': date_from, 'date_to': date_to}
            prev_filters = {**filters, 'date_from': prev_date_from, 'date_to': prev_date_to}

            current_qs = self._get_base_queryset(current_filters)
            prev_qs = self._get_base_queryset(prev_filters)

            current_total = current_qs.count()
            prev_total = prev_qs.count()

            current_closed = current_qs.filter(status__is_final=True).count()
            prev_closed = prev_qs.filter(status__is_final=True).count()

            current_overdue = current_qs.filter(
                resolution_deadline__lt=date_to,
                status__is_final=False
            ).count()
            prev_overdue = prev_qs.filter(
                resolution_deadline__lt=prev_date_to,
                status__is_final=False
            ).count()

            def calc_change(current, previous):
                if previous == 0:
                    return 100 if current > 0 else 0
                return round((current - previous) / previous * 100, 1)

            return {
                'current_period': {
                    'date_from': date_from.isoformat(),
                    'date_to': date_to.isoformat(),
                    'total': current_total,
                    'closed': current_closed,
                    'overdue': current_overdue,
                },
                'previous_period': {
                    'date_from': prev_date_from.isoformat(),
                    'date_to': prev_date_to.isoformat(),
                    'total': prev_total,
                    'closed': prev_closed,
                    'overdue': prev_overdue,
                },
                'changes': {
                    'total_change': calc_change(current_total, prev_total),
                    'closed_change': calc_change(current_closed, prev_closed),
                    'overdue_change': calc_change(current_overdue, prev_overdue),
                },
            }

        return self.cache.get_cached('trends', generate, filters=filters)

    def get_user_dashboard(self, user) -> Dict[str, Any]:
        dashboard, created = UserDashboard.objects.get_or_create(
            user=user,
            defaults={'widgets': self._get_default_widgets()}
        )
        return {
            'widgets': dashboard.widgets,
            'updated_at': dashboard.updated_at.isoformat(),
        }

    def update_user_dashboard(self, user, widgets: List[Dict[str, Any]]) -> Dict[str, Any]:
        dashboard, created = UserDashboard.objects.get_or_create(user=user)
        dashboard.widgets = widgets
        dashboard.save()
        return {
            'widgets': dashboard.widgets,
            'updated_at': dashboard.updated_at.isoformat(),
        }

    def _get_default_widgets(self) -> List[Dict[str, Any]]:
        active_widgets = DashboardWidget.objects.filter(is_active=True)
        return [
            {
                'code': widget.code,
                'position': widget.default_position,
                'visible': True,
            }
            for widget in active_widgets
        ]
