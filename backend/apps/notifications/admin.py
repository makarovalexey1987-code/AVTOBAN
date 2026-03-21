from django.contrib import admin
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


@admin.register(NotificationChannel)
class NotificationChannelAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'is_active']
    list_filter = ['is_active', 'code']
    search_fields = ['name', 'code']


@admin.register(NotificationTemplate)
class NotificationTemplateAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'channel', 'is_legally_significant', 'is_active', 'created_at']
    list_filter = ['channel', 'is_legally_significant', 'is_active', 'created_at']
    search_fields = ['name', 'code', 'subject_template']
    readonly_fields = ['created_at', 'updated_at']

    fieldsets = (
        (None, {
            'fields': ('name', 'code', 'channel')
        }),
        ('Шаблон', {
            'fields': ('subject_template', 'body_template')
        }),
        ('Настройки', {
            'fields': ('is_legally_significant', 'is_active')
        }),
        ('Даты', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(NotificationType)
class NotificationTypeAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'template', 'is_active']
    list_filter = ['is_active', 'template__channel']
    search_fields = ['name', 'code', 'description']
    raw_id_fields = ['template']


class DeliveryAttemptInline(admin.TabularInline):
    model = DeliveryAttempt
    extra = 0
    readonly_fields = ['attempt_number', 'status', 'error_message', 'attempted_at']

    def has_add_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'recipient', 'notification_type', 'channel',
        'is_read', 'is_sent', 'is_legally_significant', 'created_at'
    ]
    list_filter = [
        'notification_type', 'channel',
        'is_read', 'is_sent', 'is_legally_significant',
        'created_at'
    ]
    search_fields = ['recipient__email', 'subject', 'body']
    readonly_fields = [
        'recipient', 'notification_type', 'channel',
        'subject', 'body',
        'related_object_type', 'related_object_id',
        'is_sent', 'sent_at',
        'is_legally_significant',
        'created_at'
    ]
    raw_id_fields = ['recipient']
    inlines = [DeliveryAttemptInline]

    fieldsets = (
        (None, {
            'fields': ('recipient', 'notification_type', 'channel')
        }),
        ('Содержимое', {
            'fields': ('subject', 'body')
        }),
        ('Связанный объект', {
            'fields': ('related_object_type', 'related_object_id'),
            'classes': ('collapse',)
        }),
        ('Статус', {
            'fields': ('is_read', 'read_at', 'is_sent', 'sent_at', 'is_legally_significant')
        }),
        ('Даты', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )

    def has_add_permission(self, request):
        return False


@admin.register(DeliveryAttempt)
class DeliveryAttemptAdmin(admin.ModelAdmin):
    list_display = ['notification', 'attempt_number', 'status', 'attempted_at']
    list_filter = ['status', 'attempted_at']
    search_fields = ['notification__recipient__email', 'error_message']
    readonly_fields = ['notification', 'attempt_number', 'status', 'error_message', 'attempted_at']
    raw_id_fields = ['notification']

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(EscalationRule)
class EscalationRuleAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'trigger_type', 'trigger_days', 'escalate_to_role', 'is_active']
    list_filter = ['trigger_type', 'is_active', 'escalate_to_role']
    search_fields = ['name', 'code']
    raw_id_fields = ['escalate_to_role', 'notification_type']


@admin.register(Reminder)
class ReminderAdmin(admin.ModelAdmin):
    list_display = ['id', 'defect', 'inspection', 'reminder_type', 'scheduled_at', 'is_sent', 'sent_at']
    list_filter = ['reminder_type', 'is_sent', 'scheduled_at']
    search_fields = ['defect__id', 'inspection__id']
    raw_id_fields = ['defect', 'inspection']
    readonly_fields = ['sent_at']


@admin.register(RoutingRule)
class RoutingRuleAdmin(admin.ModelAdmin):
    list_display = [
        'name', 'code', 'object_type', 'category', 'criticality',
        'responsible_role', 'priority', 'is_active'
    ]
    list_filter = ['is_active', 'object_type', 'responsible_role']
    search_fields = ['name', 'code']
    raw_id_fields = ['object_type', 'category', 'criticality', 'responsible_role']
    ordering = ['-priority', 'name']


@admin.register(UserNotificationSettings)
class UserNotificationSettingsAdmin(admin.ModelAdmin):
    list_display = ['user', 'email_enabled', 'in_app_enabled', 'email_digest']
    list_filter = ['email_enabled', 'in_app_enabled', 'email_digest']
    search_fields = ['user__email', 'user__username']
    raw_id_fields = ['user']
