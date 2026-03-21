from rest_framework import serializers
from .models import AnalyticsSnapshot, DashboardWidget, UserDashboard


class AnalyticsSnapshotSerializer(serializers.ModelSerializer):
    snapshot_type_display = serializers.CharField(source='get_snapshot_type_display', read_only=True)

    class Meta:
        model = AnalyticsSnapshot
        fields = [
            'id',
            'snapshot_type',
            'snapshot_type_display',
            'snapshot_date',
            'data',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class DashboardWidgetSerializer(serializers.ModelSerializer):
    widget_type_display = serializers.CharField(source='get_widget_type_display', read_only=True)

    class Meta:
        model = DashboardWidget
        fields = [
            'id',
            'name',
            'code',
            'widget_type',
            'widget_type_display',
            'config',
            'default_position',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserDashboardSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserDashboard
        fields = ['id', 'widgets', 'updated_at']
        read_only_fields = ['id', 'updated_at']


class UserDashboardUpdateSerializer(serializers.Serializer):
    widgets = serializers.ListField(
        child=serializers.DictField(),
        allow_empty=True
    )


class DashboardDataSerializer(serializers.Serializer):
    total_defects = serializers.IntegerField()
    status_counts = serializers.DictField(child=serializers.IntegerField())
    overdue_count = serializers.IntegerField()
    awaiting_response_count = serializers.IntegerField()
    on_review_count = serializers.IntegerField()


class DefectsDynamicsItemSerializer(serializers.Serializer):
    period = serializers.CharField()
    created = serializers.IntegerField()
    closed = serializers.IntegerField()


class DefectsDynamicsSerializer(serializers.Serializer):
    items = DefectsDynamicsItemSerializer(many=True)


class DistributionItemSerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    code = serializers.CharField()
    color = serializers.CharField(required=False)
    count = serializers.IntegerField()
    percentage = serializers.FloatField()


class DistributionSerializer(serializers.Serializer):
    items = DistributionItemSerializer(many=True)


class TopObjectItemSerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    code = serializers.CharField()
    total_defects = serializers.IntegerField()
    open_defects = serializers.IntegerField()
    overdue_defects = serializers.IntegerField()
    critical_defects = serializers.IntegerField()


class TopObjectsSerializer(serializers.Serializer):
    items = TopObjectItemSerializer(many=True)


class ContractorEfficiencyItemSerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    total_assigned = serializers.IntegerField()
    completed = serializers.IntegerField()
    in_progress = serializers.IntegerField()
    overdue = serializers.IntegerField()
    completion_rate = serializers.FloatField()


class ContractorEfficiencySerializer(serializers.Serializer):
    items = ContractorEfficiencyItemSerializer(many=True)


class SLAComplianceSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    on_time = serializers.IntegerField()
    overdue = serializers.IntegerField()
    compliance_rate = serializers.FloatField()
    response_compliance = serializers.FloatField()
    resolution_compliance = serializers.FloatField()


class TimeStatsSerializer(serializers.Serializer):
    average_days = serializers.FloatField()
    min_days = serializers.IntegerField()
    max_days = serializers.IntegerField()
    median_days = serializers.IntegerField()
    total_count = serializers.IntegerField()


class InspectorWorkloadItemSerializer(serializers.Serializer):
    id = serializers.CharField()
    email = serializers.CharField()
    full_name = serializers.CharField()
    created_count = serializers.IntegerField()
    open_count = serializers.IntegerField()
    closed_count = serializers.IntegerField()


class InspectorWorkloadSerializer(serializers.Serializer):
    items = InspectorWorkloadItemSerializer(many=True)


class PeriodDataSerializer(serializers.Serializer):
    date_from = serializers.CharField()
    date_to = serializers.CharField()
    total = serializers.IntegerField()
    closed = serializers.IntegerField()
    overdue = serializers.IntegerField()


class TrendChangesSerializer(serializers.Serializer):
    total_change = serializers.FloatField()
    closed_change = serializers.FloatField()
    overdue_change = serializers.FloatField()


class TrendsSerializer(serializers.Serializer):
    current_period = PeriodDataSerializer()
    previous_period = PeriodDataSerializer()
    changes = TrendChangesSerializer()


class AnalyticsFilterSerializer(serializers.Serializer):
    date_from = serializers.DateField(required=False)
    date_to = serializers.DateField(required=False)
    object_id = serializers.IntegerField(required=False)
    object_type_id = serializers.IntegerField(required=False)
    contractor_id = serializers.IntegerField(required=False)
    category_id = serializers.UUIDField(required=False)
    criticality_id = serializers.UUIDField(required=False)
    warranty_scope = serializers.BooleanField(required=False)
    period = serializers.ChoiceField(
        choices=['day', 'week', 'month'],
        required=False,
        default='day'
    )
    limit = serializers.IntegerField(required=False, default=10, min_value=1, max_value=100)
