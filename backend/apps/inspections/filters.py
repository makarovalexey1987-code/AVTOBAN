import django_filters
from django.db.models import Q

from .models import Inspection, InspectionStatus


class InspectionFilter(django_filters.FilterSet):
    object = django_filters.NumberFilter(field_name='object_id')
    inspection_type = django_filters.CharFilter(field_name='inspection_type')
    status = django_filters.ModelChoiceFilter(
        queryset=InspectionStatus.objects.all(),
        field_name='status'
    )
    planned_date_from = django_filters.DateFilter(
        field_name='planned_date',
        lookup_expr='gte'
    )
    planned_date_to = django_filters.DateFilter(
        field_name='planned_date',
        lookup_expr='lte'
    )
    created_by = django_filters.NumberFilter(field_name='created_by_id')
    participant = django_filters.NumberFilter(method='filter_participant')
    search = django_filters.CharFilter(method='filter_search')
    road_name = django_filters.CharFilter(
        field_name='road_address__road_name',
        lookup_expr='icontains'
    )
    road_km = django_filters.CharFilter(method='filter_road_km')
    exclude_completed = django_filters.BooleanFilter(method='filter_exclude_completed')

    class Meta:
        model = Inspection
        fields = [
            'object',
            'inspection_type',
            'status',
            'planned_date_from',
            'planned_date_to',
            'created_by',
            'participant',
            'search',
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
            Q(object__name__icontains=value) |
            Q(object__code__icontains=value)
        )

    def filter_participant(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(participants__user_id=value).distinct()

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

    def filter_exclude_completed(self, queryset, name, value):
        if not value:
            return queryset
        data = self.data or {}
        if data.get('status'):
            return queryset
        return queryset.exclude(status__code='COMPLETED')


class InspectionStatusFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    search = django_filters.CharFilter(field_name='name', lookup_expr='icontains')

    class Meta:
        model = InspectionStatus
        fields = ['is_active', 'search']
