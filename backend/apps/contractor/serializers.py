from rest_framework import serializers

from apps.defects.models import Defect
from apps.defects.serializers import DefectStatusSerializer
from apps.inspections.models import InspectionParticipant
from apps.notifications.models import Notification
from apps.objects.models import Object


class ContractorDefectSerializer(serializers.ModelSerializer):
    object = serializers.SerializerMethodField()
    status = DefectStatusSerializer(read_only=True)
    road_address = serializers.JSONField(read_only=True)
    process_type = serializers.CharField(read_only=True)
    is_warranty_case = serializers.SerializerMethodField()
    is_overdue = serializers.SerializerMethodField()

    class Meta:
        model = Defect
        fields = [
            'id', 'title', 'object', 'response_deadline',
            'resolution_deadline', 'status', 'road_address',
            'process_type', 'is_warranty_case', 'is_overdue'
        ]

    def get_object(self, obj):
        if obj.object:
            return {
                'id': obj.object.id,
                'name': obj.object.name,
                'address': obj.object.address or '',
            }
        return None

    def get_is_warranty_case(self, obj):
        return obj.is_warranty_case

    def get_is_overdue(self, obj):
        from datetime import date
        today = date.today()
        if obj.status.is_final:
            return False
        if obj.response_deadline and obj.response_deadline < today:
            return True
        if obj.resolution_deadline and obj.resolution_deadline < today:
            return True
        return False


class ContractorInspectionInviteSerializer(serializers.ModelSerializer):
    inspection_id = serializers.UUIDField(source='inspection.id', read_only=True)
    inspection_code = serializers.CharField(source='inspection.code', read_only=True)
    inspection_title = serializers.CharField(source='inspection.title', read_only=True)
    planned_date = serializers.DateField(source='inspection.planned_date', read_only=True)
    object_name = serializers.CharField(
        source='inspection.object.name',
        read_only=True,
        default=''
    )
    object_address = serializers.CharField(
        source='inspection.object.address',
        read_only=True,
        default=''
    )

    class Meta:
        model = InspectionParticipant
        fields = [
            'id', 'inspection_id', 'inspection_code', 'inspection_title',
            'planned_date', 'object_name', 'object_address', 'role', 'confirmation_status',
            'invited_at', 'invitation_deadline'
        ]


class ContractorNotificationSerializer(serializers.ModelSerializer):
    notification_type_name = serializers.CharField(
        source='notification_type.name',
        read_only=True
    )

    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type_name', 'subject', 'body',
            'is_read', 'read_at', 'related_object_id', 'created_at'
        ]


class ContractorObjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Object
        fields = ['id', 'code', 'name', 'address', 'road_address', 'warranty_start_date', 'warranty_end_date']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['road_address'] = instance.road_address or {}
        return data


class ContractorDashboardSerializer(serializers.Serializer):
    stats = serializers.DictField()
    awaiting_action = ContractorDefectSerializer(many=True)
    in_progress = ContractorDefectSerializer(many=True)
    inspection_invites = ContractorInspectionInviteSerializer(many=True)
    notifications = ContractorNotificationSerializer(many=True)
    warranty_cases = ContractorDefectSerializer(many=True)
    my_objects = ContractorObjectSerializer(many=True)
    warranty_obligations = ContractorObjectSerializer(many=True)
