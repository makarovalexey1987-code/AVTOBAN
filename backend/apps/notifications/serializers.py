from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.contenttypes.models import ContentType

from .models import (
    NotificationChannel,
    NotificationTemplate,
    NotificationType,
    Notification,
    DeliveryAttempt,
    EscalationRule,
    Reminder,
    RoutingRule,
    UserNotificationSettings,
)
from apps.users.models import Role

User = get_user_model()


class NotificationChannelSerializer(serializers.ModelSerializer):
    code_display = serializers.CharField(source='get_code_display', read_only=True)

    class Meta:
        model = NotificationChannel
        fields = ['id', 'name', 'code', 'code_display', 'is_active']
        read_only_fields = ['id']


class NotificationTemplateSerializer(serializers.ModelSerializer):
    channel = NotificationChannelSerializer(read_only=True)
    channel_id = serializers.PrimaryKeyRelatedField(
        queryset=NotificationChannel.objects.all(),
        source='channel',
        write_only=True
    )

    class Meta:
        model = NotificationTemplate
        fields = [
            'id', 'name', 'code', 'channel', 'channel_id',
            'subject_template', 'body_template',
            'is_legally_significant', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class NotificationTypeSerializer(serializers.ModelSerializer):
    template = NotificationTemplateSerializer(read_only=True)
    template_id = serializers.PrimaryKeyRelatedField(
        queryset=NotificationTemplate.objects.all(),
        source='template',
        write_only=True
    )

    class Meta:
        model = NotificationType
        fields = [
            'id', 'name', 'code', 'template', 'template_id',
            'description', 'is_active'
        ]
        read_only_fields = ['id']


class UserShortSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'email']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class NotificationSerializer(serializers.ModelSerializer):
    recipient = UserShortSerializer(read_only=True)
    notification_type = NotificationTypeSerializer(read_only=True)
    channel = NotificationChannelSerializer(read_only=True)
    related_object_type_name = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            'id', 'recipient', 'notification_type', 'channel',
            'subject', 'body',
            'related_object_type', 'related_object_type_name', 'related_object_id',
            'is_read', 'read_at',
            'is_sent', 'sent_at',
            'is_legally_significant',
            'created_at'
        ]
        read_only_fields = [
            'id', 'recipient', 'notification_type', 'channel',
            'subject', 'body',
            'related_object_type', 'related_object_id',
            'is_sent', 'sent_at',
            'is_legally_significant',
            'created_at'
        ]

    def get_related_object_type_name(self, obj):
        if obj.related_object_type:
            return obj.related_object_type.model
        return None


class NotificationListSerializer(serializers.ModelSerializer):
    notification_type_name = serializers.CharField(
        source='notification_type.name',
        read_only=True
    )
    notification_type = serializers.SerializerMethodField()
    channel_name = serializers.CharField(
        source='channel.name',
        read_only=True
    )
    recipient = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Notification
        fields = [
            'id', 'recipient', 'notification_type', 'notification_type_name', 'channel_name',
            'subject', 'body',
            'related_object_type', 'related_object_id',
            'is_read', 'read_at',
            'is_sent', 'is_legally_significant',
            'created_at'
        ]

    def get_notification_type(self, obj):
        if obj.notification_type_id:
            return {
                'id': obj.notification_type.id,
                'name': obj.notification_type.name,
                'code': obj.notification_type.code,
            }
        return None


class NotificationCreateSerializer(serializers.Serializer):
    recipient_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='recipient'
    )
    notification_type_code = serializers.CharField()
    context = serializers.DictField(required=False, default=dict)
    related_object_type = serializers.CharField(required=False, allow_null=True)
    related_object_id = serializers.CharField(required=False, allow_null=True, allow_blank=True)


class NotificationReadSerializer(serializers.Serializer):
    notification_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        allow_empty=True
    )


class DeliveryAttemptSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = DeliveryAttempt
        fields = [
            'id', 'notification', 'attempt_number',
            'status', 'status_display',
            'error_message', 'attempted_at'
        ]
        read_only_fields = ['id', 'notification', 'attempt_number', 'attempted_at']


class RoleShortSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()

    def to_representation(self, instance):
        return {
            'id': instance.id,
            'name': instance.get_name_display() if hasattr(instance, 'get_name_display') else instance.name
        }


class EscalationRuleSerializer(serializers.ModelSerializer):
    trigger_type_display = serializers.CharField(
        source='get_trigger_type_display',
        read_only=True
    )
    escalate_to_role = RoleShortSerializer(read_only=True)
    escalate_to_role_id = serializers.PrimaryKeyRelatedField(
        queryset=Role.objects.all(),
        source='escalate_to_role',
        write_only=True
    )
    notification_type = NotificationTypeSerializer(read_only=True)
    notification_type_id = serializers.PrimaryKeyRelatedField(
        queryset=NotificationType.objects.all(),
        source='notification_type',
        write_only=True
    )

    class Meta:
        model = EscalationRule
        fields = [
            'id', 'name', 'code',
            'trigger_type', 'trigger_type_display', 'trigger_days',
            'escalate_to_role', 'escalate_to_role_id',
            'notification_type', 'notification_type_id',
            'is_active'
        ]
        read_only_fields = ['id']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        from apps.users.models import Role
        self.fields['escalate_to_role_id'].queryset = Role.objects.all()


class ReminderSerializer(serializers.ModelSerializer):
    reminder_type_display = serializers.CharField(
        source='get_reminder_type_display',
        read_only=True
    )

    class Meta:
        model = Reminder
        fields = [
            'id', 'defect', 'inspection',
            'reminder_type', 'reminder_type_display',
            'scheduled_at', 'sent_at', 'is_sent'
        ]
        read_only_fields = ['id', 'sent_at', 'is_sent']


class ReminderCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reminder
        fields = ['defect', 'inspection', 'reminder_type', 'scheduled_at']

    def validate(self, data):
        if not data.get('defect') and not data.get('inspection'):
            raise serializers.ValidationError(
                'Необходимо указать дефект или осмотр'
            )
        if data.get('defect') and data.get('inspection'):
            raise serializers.ValidationError(
                'Можно указать только дефект или только осмотр'
            )
        return data


class RoutingRuleSerializer(serializers.ModelSerializer):
    responsible_role = RoleShortSerializer(read_only=True)
    responsible_role_id = serializers.PrimaryKeyRelatedField(
        queryset=Role.objects.all(),
        source='responsible_role',
        write_only=True
    )
    object_type_name = serializers.CharField(
        source='object_type.name',
        read_only=True,
        allow_null=True
    )
    category_name = serializers.CharField(
        source='category.name',
        read_only=True,
        allow_null=True
    )
    criticality_name = serializers.CharField(
        source='criticality.name',
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = RoutingRule
        fields = [
            'id', 'name', 'code',
            'object_type', 'object_type_name',
            'category', 'category_name',
            'criticality', 'criticality_name',
            'responsible_role', 'responsible_role_id',
            'priority', 'is_active'
        ]
        read_only_fields = ['id']

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        from apps.users.models import Role
        self.fields['responsible_role_id'].queryset = Role.objects.all()


class UserNotificationSettingsSerializer(serializers.ModelSerializer):
    email_digest_display = serializers.CharField(
        source='get_email_digest_display',
        read_only=True
    )

    class Meta:
        model = UserNotificationSettings
        fields = [
            'id', 'user',
            'email_enabled', 'in_app_enabled',
            'email_digest', 'email_digest_display',
            'quiet_hours_start', 'quiet_hours_end'
        ]
        read_only_fields = ['id', 'user']


class UserNotificationSettingsUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserNotificationSettings
        fields = [
            'email_enabled', 'in_app_enabled',
            'email_digest',
            'quiet_hours_start', 'quiet_hours_end'
        ]

    def validate(self, data):
        quiet_start = data.get('quiet_hours_start')
        quiet_end = data.get('quiet_hours_end')

        if quiet_start and not quiet_end:
            raise serializers.ValidationError({
                'quiet_hours_end': 'Укажите время окончания тихих часов'
            })
        if quiet_end and not quiet_start:
            raise serializers.ValidationError({
                'quiet_hours_start': 'Укажите время начала тихих часов'
            })

        return data


class DefectRouteSerializer(serializers.Serializer):
    routing_rule = RoutingRuleSerializer(read_only=True)
    suggested_assignee = UserShortSerializer(read_only=True, allow_null=True)


class DefectRouteSetSerializer(serializers.Serializer):
    assignee_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='assignee'
    )


class UnreadCountSerializer(serializers.Serializer):
    count = serializers.IntegerField()
