import django_filters
from django.db.models import Q
from django.contrib.contenttypes.models import ContentType

from .models import (
    Notification,
    NotificationChannel,
    NotificationType,
    EscalationRule,
    RoutingRule,
    Reminder,
)


class NotificationFilter(django_filters.FilterSet):
    notification_type = django_filters.ModelChoiceFilter(
        queryset=NotificationType.objects.all(),
        field_name='notification_type'
    )
    channel = django_filters.ModelChoiceFilter(
        queryset=NotificationChannel.objects.all(),
        field_name='channel'
    )
    is_read = django_filters.BooleanFilter(field_name='is_read')
    is_sent = django_filters.BooleanFilter(field_name='is_sent')
    is_legally_significant = django_filters.BooleanFilter(field_name='is_legally_significant')
    created_at_from = django_filters.DateTimeFilter(
        field_name='created_at',
        lookup_expr='gte'
    )
    created_at_to = django_filters.DateTimeFilter(
        field_name='created_at',
        lookup_expr='lte'
    )
    search = django_filters.CharFilter(method='filter_search')
    related_object_type = django_filters.CharFilter(method='filter_related_object_type')
    related_object_id = django_filters.CharFilter(method='filter_related_object_id')

    class Meta:
        model = Notification
        fields = [
            'notification_type',
            'channel',
            'is_read',
            'is_sent',
            'is_legally_significant',
            'created_at_from',
            'created_at_to',
            'search',
            'related_object_type',
            'related_object_id',
        ]

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(subject__icontains=value) |
            Q(body__icontains=value)
        )

    def filter_related_object_type(self, queryset, name, value):
        if not value:
            return queryset
        value = value.strip().lower()
        if '.' in value:
            app_label, model = value.split('.', 1)
            ct = ContentType.objects.filter(
                app_label=app_label,
                model=model
            ).first()
        else:
            ct = ContentType.objects.filter(model=value).first()
        if ct:
            return queryset.filter(related_object_type=ct)
        return queryset.none()

    def filter_related_object_id(self, queryset, name, value):
        if not value:
            return queryset
        if not str(value).isdigit():
            return queryset.none()
        return queryset.filter(related_object_id=value)


class NotificationChannelFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    code = django_filters.ChoiceFilter(
        choices=NotificationChannel.ChannelCode.choices,
        field_name='code'
    )

    class Meta:
        model = NotificationChannel
        fields = ['is_active', 'code']


class NotificationTypeFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    search = django_filters.CharFilter(method='filter_search')

    class Meta:
        model = NotificationType
        fields = ['is_active', 'search']

    def filter_search(self, queryset, name, value):
        if not value:
            return queryset
        return queryset.filter(
            Q(name__icontains=value) |
            Q(code__icontains=value) |
            Q(description__icontains=value)
        )


class EscalationRuleFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    trigger_type = django_filters.ChoiceFilter(
        choices=EscalationRule.TriggerType.choices,
        field_name='trigger_type'
    )
    escalate_to_role = django_filters.NumberFilter(field_name='escalate_to_role_id')

    class Meta:
        model = EscalationRule
        fields = ['is_active', 'trigger_type', 'escalate_to_role']


class RoutingRuleFilter(django_filters.FilterSet):
    is_active = django_filters.BooleanFilter(field_name='is_active')
    object_type = django_filters.NumberFilter(field_name='object_type_id')
    category = django_filters.NumberFilter(field_name='category_id')
    criticality = django_filters.NumberFilter(field_name='criticality_id')
    responsible_role = django_filters.NumberFilter(field_name='responsible_role_id')

    class Meta:
        model = RoutingRule
        fields = ['is_active', 'object_type', 'category', 'criticality', 'responsible_role']


class ReminderFilter(django_filters.FilterSet):
    is_sent = django_filters.BooleanFilter(field_name='is_sent')
    reminder_type = django_filters.ChoiceFilter(
        choices=Reminder.ReminderType.choices,
        field_name='reminder_type'
    )
    defect = django_filters.UUIDFilter(field_name='defect_id')
    inspection = django_filters.NumberFilter(field_name='inspection_id')
    scheduled_at_from = django_filters.DateTimeFilter(
        field_name='scheduled_at',
        lookup_expr='gte'
    )
    scheduled_at_to = django_filters.DateTimeFilter(
        field_name='scheduled_at',
        lookup_expr='lte'
    )

    class Meta:
        model = Reminder
        fields = ['is_sent', 'reminder_type', 'defect', 'inspection', 'scheduled_at_from', 'scheduled_at_to']
