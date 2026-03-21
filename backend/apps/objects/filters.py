import django_filters
from django.db.models import Q

from .models import Object, Contractor, ObjectType


class ObjectFilter(django_filters.FilterSet):
    object_type = django_filters.ModelChoiceFilter(
        queryset=ObjectType.objects.all(),
        field_name='object_type'
    )
    is_active = django_filters.BooleanFilter(field_name='is_active')
    responsible_user = django_filters.NumberFilter(field_name='responsible_user_id')
    warranty_end_date_from = django_filters.DateFilter(
        field_name='warranty_end_date',
        lookup_expr='gte'
    )
    warranty_end_date_to = django_filters.DateFilter(
        field_name='warranty_end_date',
        lookup_expr='lte'
    )
    search = django_filters.CharFilter(method='filter_search')
    contractor = django_filters.ModelChoiceFilter(
        queryset=Contractor.objects.all(),
        method='filter_contractor'
    )
    road_name = django_filters.CharFilter(
        field_name='road_address__road_name',
        lookup_expr='icontains'
    )
    road_km = django_filters.CharFilter(method='filter_road_km')

    class Meta:
        model = Object
        fields = [
            'object_type',
            'is_active',
            'responsible_user',
            'warranty_end_date_from',
            'warranty_end_date_to',
            'search',
            'contractor',
            'road_name',
            'road_km',
        ]

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(name__icontains=value) |
            Q(code__icontains=value) |
            Q(address__icontains=value)
        )

    def filter_contractor(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            object_contractors__contractor=value,
            object_contractors__is_active=True
        ).distinct()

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


class ContractorFilter(django_filters.FilterSet):
    search = django_filters.CharFilter(method='filter_search')
    is_active = django_filters.BooleanFilter(field_name='is_active')

    class Meta:
        model = Contractor
        fields = ['search', 'is_active']

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(name__icontains=value) |
            Q(inn__icontains=value) |
            Q(contact_person__icontains=value)
        )


class ObjectTypeFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    search = django_filters.CharFilter(field_name='name', lookup_expr='icontains')

    class Meta:
        model = ObjectType
        fields = ['is_active', 'search']
