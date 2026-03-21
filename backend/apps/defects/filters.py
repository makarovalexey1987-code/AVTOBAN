import django_filters
from django.db.models import Q

from .models import (
    Defect,
    DefectCategory,
    DefectCriticality,
    DefectStatus,
    DefectTemplate,
)
from apps.objects.models import Object, Contractor


class DefectCategoryFilter(django_filters.FilterSet):
    search = django_filters.CharFilter(method='filter_search')
    is_active = django_filters.BooleanFilter(field_name='is_active')
    parent = django_filters.UUIDFilter(field_name='parent_id')
    root_only = django_filters.BooleanFilter(method='filter_root_only')

    class Meta:
        model = DefectCategory
        fields = ['search', 'is_active', 'parent', 'root_only']

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(name__icontains=value) |
            Q(code__icontains=value) |
            Q(description__icontains=value)
        )

    def filter_root_only(self, queryset, name, value):
        if value:
            return queryset.filter(parent__isnull=True)
        return queryset


class DefectCriticalityFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    search = django_filters.CharFilter(method='filter_search')

    class Meta:
        model = DefectCriticality
        fields = ['is_active', 'search']

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(name__icontains=value) |
            Q(code__icontains=value)
        )


class DefectStatusFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    is_initial = django_filters.BooleanFilter(field_name='is_initial')
    is_final = django_filters.BooleanFilter(field_name='is_final')
    search = django_filters.CharFilter(method='filter_search')

    class Meta:
        model = DefectStatus
        fields = ['is_active', 'is_initial', 'is_final', 'search']

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(name__icontains=value) |
            Q(code__icontains=value)
        )


class DefectFilter(django_filters.FilterSet):
    object = django_filters.ModelChoiceFilter(
        queryset=Object.objects.filter(is_deleted=False),
        field_name='object'
    )
    category = django_filters.ModelChoiceFilter(
        queryset=DefectCategory.objects.filter(is_active=True),
        field_name='category'
    )
    criticality = django_filters.ModelChoiceFilter(
        queryset=DefectCriticality.objects.filter(is_active=True),
        field_name='criticality'
    )
    status = django_filters.ModelChoiceFilter(
        queryset=DefectStatus.objects.filter(is_active=True),
        field_name='status'
    )
    status_code = django_filters.CharFilter(method='filter_status_code')
    assigned_contractor = django_filters.ModelChoiceFilter(
        queryset=Contractor.objects.filter(is_active=True),
        field_name='assigned_contractor'
    )
    created_by = django_filters.NumberFilter(field_name='created_by_id')
    detected_at_from = django_filters.DateFilter(
        field_name='detected_at',
        lookup_expr='gte'
    )
    detected_at_to = django_filters.DateFilter(
        field_name='detected_at',
        lookup_expr='lte'
    )
    created_at_from = django_filters.DateTimeFilter(
        field_name='created_at',
        lookup_expr='gte'
    )
    created_at_to = django_filters.DateTimeFilter(
        field_name='created_at',
        lookup_expr='lte'
    )
    response_deadline_from = django_filters.DateFilter(
        field_name='response_deadline',
        lookup_expr='gte'
    )
    response_deadline_to = django_filters.DateFilter(
        field_name='response_deadline',
        lookup_expr='lte'
    )
    resolution_deadline_from = django_filters.DateFilter(
        field_name='resolution_deadline',
        lookup_expr='gte'
    )
    resolution_deadline_to = django_filters.DateFilter(
        field_name='resolution_deadline',
        lookup_expr='lte'
    )
    search = django_filters.CharFilter(method='filter_search')
    overdue = django_filters.BooleanFilter(method='filter_overdue')
    deadline_status = django_filters.CharFilter(method='filter_deadline_status')
    has_contractor = django_filters.BooleanFilter(method='filter_has_contractor')
    process_type = django_filters.CharFilter(field_name='process_type', lookup_expr='exact')
    is_warranty_case = django_filters.BooleanFilter(method='filter_is_warranty_case')
    road_name = django_filters.CharFilter(
        field_name='road_address__road_name',
        lookup_expr='icontains'
    )
    road_km = django_filters.CharFilter(method='filter_road_km')
    exclude_completed = django_filters.BooleanFilter(method='filter_exclude_completed')

    class Meta:
        model = Defect
        fields = [
            'object',
            'category',
            'criticality',
            'status',
            'status_code',
            'assigned_contractor',
            'created_by',
            'detected_at_from',
            'detected_at_to',
            'created_at_from',
            'created_at_to',
            'response_deadline_from',
            'response_deadline_to',
            'resolution_deadline_from',
            'resolution_deadline_to',
            'search',
            'overdue',
            'deadline_status',
            'has_contractor',
            'process_type',
            'is_warranty_case',
            'road_name',
            'road_km',
            'exclude_completed',
        ]

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(code__icontains=value) |
            Q(title__icontains=value) |
            Q(description__icontains=value) |
            Q(location__icontains=value)
        )

    def filter_overdue(self, queryset, name, value):
        if not value:
            return queryset
        from datetime import date
        today = date.today()
        return queryset.filter(
            Q(response_deadline__lt=today) |
            Q(resolution_deadline__lt=today)
        ).exclude(status__is_final=True)

    def filter_deadline_status(self, queryset, name, value):
        if not value:
            return queryset

        from datetime import date, timedelta

        today = date.today()
        due_soon_threshold = today + timedelta(days=3)
        normalized = str(value).strip().lower().replace('-', '_')
        deadline_query = Q(response_deadline__isnull=False) | Q(resolution_deadline__isnull=False)
        overdue_query = Q(response_deadline__lt=today) | Q(resolution_deadline__lt=today)
        due_soon_query = (
            Q(response_deadline__range=(today, due_soon_threshold)) |
            Q(resolution_deadline__range=(today, due_soon_threshold))
        )

        if normalized == 'overdue':
            return queryset.filter(overdue_query).exclude(status__is_final=True)

        if normalized in {'due_soon', 'warning'}:
            return queryset.filter(deadline_query & due_soon_query).exclude(
                overdue_query | Q(status__is_final=True)
            )

        if normalized in {'on_time', 'in_time'}:
            return queryset.filter(deadline_query).exclude(
                overdue_query | due_soon_query | Q(status__is_final=True)
            )

        return queryset

    def filter_has_contractor(self, queryset, name, value):
        if value is None:
            return queryset
        if value:
            return queryset.filter(assigned_contractor__isnull=False)
        return queryset.filter(assigned_contractor__isnull=True)

    def filter_is_warranty_case(self, queryset, name, value):
        if value is None:
            return queryset
        if value:
            return queryset.filter(process_type='WARRANTY')
        return queryset.filter(process_type='STANDARD')

    def filter_road_km(self, queryset, name, value):
        if value in (None, ''):
            return queryset

        raw = str(value).strip()
        candidates = {raw}
        try:
            numeric = float(raw)
            if numeric.is_integer():
                candidates.add(int(numeric))
            candidates.add(numeric)
        except (TypeError, ValueError):
            pass

        query = Q()
        for candidate in candidates:
            query |= Q(road_address__km=candidate)
        return queryset.filter(query)

    def filter_status_code(self, queryset, name, value):
        if not value:
            return queryset
        code_normalized = value.lower().replace('-', '_')
        code_map = {
            'new': 'NEW',
            'assigned': 'ASSIGNED',
            'in_progress': 'IN_PROGRESS',
            'under_review': 'ON_REVIEW',
            'disputed': 'IN_DISPUTE',
            'resolution_submitted': 'ON_REVIEW',
            'resolved': 'CLOSED',
            'rejected': 'REJECTED',
        }
        backend_code = code_map.get(code_normalized) or code_normalized.upper()
        return queryset.filter(status__code=backend_code)

    def filter_exclude_completed(self, queryset, name, value):
        if not value:
            return queryset
        data = self.data or {}
        if data.get('status') or data.get('status_code'):
            return queryset
        return queryset.exclude(status__is_final=True)


class DefectTemplateFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    category = django_filters.ModelChoiceFilter(
        queryset=DefectCategory.objects.filter(is_active=True),
        field_name='category'
    )
    criticality = django_filters.ModelChoiceFilter(
        queryset=DefectCriticality.objects.filter(is_active=True),
        field_name='criticality'
    )
    search = django_filters.CharFilter(method='filter_search')

    class Meta:
        model = DefectTemplate
        fields = ['is_active', 'category', 'criticality', 'search']

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(name__icontains=value) |
            Q(title__icontains=value) |
            Q(description__icontains=value)
        )
