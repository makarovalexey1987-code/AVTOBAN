from typing import Optional, List
from django.db.models import QuerySet, Q
from django.contrib.auth import get_user_model
from django.utils import timezone

from .models import (
    Notification,
    NotificationChannel,
    NotificationTemplate,
    NotificationType,
    DeliveryAttempt,
    EscalationRule,
    Reminder,
    RoutingRule,
    UserNotificationSettings,
)

User = get_user_model()


class NotificationRepository:
    @staticmethod
    def get_by_id(notification_id: int) -> Optional[Notification]:
        return Notification.objects.filter(id=notification_id).select_related(
            'recipient', 'notification_type', 'channel'
        ).first()

    @staticmethod
    def get_list(filters: dict = None) -> QuerySet[Notification]:
        queryset = Notification.objects.select_related(
            'recipient', 'notification_type', 'channel'
        )

        if not filters:
            return queryset

        if filters.get('recipient'):
            queryset = queryset.filter(recipient=filters['recipient'])

        if filters.get('notification_type'):
            queryset = queryset.filter(notification_type_id=filters['notification_type'])

        if filters.get('channel'):
            queryset = queryset.filter(channel_id=filters['channel'])

        if filters.get('is_read') is not None:
            queryset = queryset.filter(is_read=filters['is_read'])

        if filters.get('is_sent') is not None:
            queryset = queryset.filter(is_sent=filters['is_sent'])

        if filters.get('created_at_from'):
            queryset = queryset.filter(created_at__gte=filters['created_at_from'])

        if filters.get('created_at_to'):
            queryset = queryset.filter(created_at__lte=filters['created_at_to'])

        return queryset

    @staticmethod
    def get_user_notifications(user, is_read: Optional[bool] = None) -> QuerySet[Notification]:
        queryset = Notification.objects.filter(recipient=user).select_related(
            'notification_type', 'channel'
        )
        if is_read is not None:
            queryset = queryset.filter(is_read=is_read)
        return queryset

    @staticmethod
    def get_unread(user) -> QuerySet[Notification]:
        return Notification.objects.filter(
            recipient=user,
            is_read=False
        ).select_related('notification_type', 'channel')

    @staticmethod
    def get_unread_count(user) -> int:
        return Notification.objects.filter(recipient=user, is_read=False).count()

    @staticmethod
    def get_pending_notifications() -> QuerySet[Notification]:
        return Notification.objects.filter(is_sent=False).select_related(
            'recipient', 'notification_type', 'channel'
        )

    @staticmethod
    def create(
        recipient,
        notification_type: NotificationType,
        channel: NotificationChannel,
        subject: str,
        body: str,
        related_object=None,
        is_legally_significant: bool = False
    ) -> Notification:
        notification = Notification(
            recipient=recipient,
            notification_type=notification_type,
            channel=channel,
            subject=subject,
            body=body,
            is_legally_significant=is_legally_significant
        )

        if related_object:
            from django.contrib.contenttypes.models import ContentType
            notification.related_object_type = ContentType.objects.get_for_model(related_object)
            # CharField: храним строковое представление PK (UUID и int).
            notification.related_object_id = str(related_object.pk)

        notification.save()
        return notification

    @staticmethod
    def mark_as_read(notification: Notification) -> Notification:
        notification.is_read = True
        notification.read_at = timezone.now()
        notification.save(update_fields=['is_read', 'read_at'])
        return notification

    @staticmethod
    def mark_as_sent(notification: Notification) -> Notification:
        notification.is_sent = True
        notification.sent_at = timezone.now()
        notification.save(update_fields=['is_sent', 'sent_at'])
        return notification

    @staticmethod
    def mark_all_as_read(user) -> int:
        return Notification.objects.filter(
            recipient=user,
            is_read=False
        ).update(is_read=True, read_at=timezone.now())


class NotificationChannelRepository:
    @staticmethod
    def get_by_id(channel_id: int) -> Optional[NotificationChannel]:
        return NotificationChannel.objects.filter(id=channel_id).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[NotificationChannel]:
        return NotificationChannel.objects.filter(code=code).first()

    @staticmethod
    def get_active() -> QuerySet[NotificationChannel]:
        return NotificationChannel.objects.filter(is_active=True)


class NotificationTemplateRepository:
    @staticmethod
    def get_by_id(template_id: int) -> Optional[NotificationTemplate]:
        return NotificationTemplate.objects.filter(id=template_id).select_related('channel').first()

    @staticmethod
    def get_by_code(code: str) -> Optional[NotificationTemplate]:
        return NotificationTemplate.objects.filter(code=code).select_related('channel').first()

    @staticmethod
    def get_active() -> QuerySet[NotificationTemplate]:
        return NotificationTemplate.objects.filter(is_active=True).select_related('channel')


class NotificationTypeRepository:
    @staticmethod
    def get_by_id(type_id: int) -> Optional[NotificationType]:
        return NotificationType.objects.filter(id=type_id).select_related('template').first()

    @staticmethod
    def get_by_code(code: str) -> Optional[NotificationType]:
        return NotificationType.objects.filter(code=code).select_related(
            'template', 'template__channel'
        ).first()

    @staticmethod
    def get_active() -> QuerySet[NotificationType]:
        return NotificationType.objects.filter(is_active=True).select_related('template')


class DeliveryAttemptRepository:
    @staticmethod
    def get_by_notification(notification: Notification) -> QuerySet[DeliveryAttempt]:
        return DeliveryAttempt.objects.filter(notification=notification)

    @staticmethod
    def get_last_attempt(notification: Notification) -> Optional[DeliveryAttempt]:
        return DeliveryAttempt.objects.filter(notification=notification).order_by('-attempt_number').first()

    @staticmethod
    def create(
        notification: Notification,
        status: str = DeliveryAttempt.Status.PENDING,
        error_message: str = ''
    ) -> DeliveryAttempt:
        last_attempt = DeliveryAttemptRepository.get_last_attempt(notification)
        attempt_number = (last_attempt.attempt_number + 1) if last_attempt else 1

        return DeliveryAttempt.objects.create(
            notification=notification,
            attempt_number=attempt_number,
            status=status,
            error_message=error_message
        )


class EscalationRuleRepository:
    @staticmethod
    def get_by_id(rule_id: int) -> Optional[EscalationRule]:
        return EscalationRule.objects.filter(id=rule_id).select_related(
            'escalate_to_role', 'notification_type'
        ).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[EscalationRule]:
        return EscalationRule.objects.filter(code=code).select_related(
            'escalate_to_role', 'notification_type'
        ).first()

    @staticmethod
    def get_active() -> QuerySet[EscalationRule]:
        return EscalationRule.objects.filter(is_active=True).select_related(
            'escalate_to_role', 'notification_type'
        )

    @staticmethod
    def get_by_trigger_type(trigger_type: str) -> QuerySet[EscalationRule]:
        return EscalationRule.objects.filter(
            trigger_type=trigger_type,
            is_active=True
        ).select_related('escalate_to_role', 'notification_type')


class ReminderRepository:
    @staticmethod
    def get_by_id(reminder_id: int) -> Optional[Reminder]:
        return Reminder.objects.filter(id=reminder_id).select_related('defect', 'inspection').first()

    @staticmethod
    def get_pending() -> QuerySet[Reminder]:
        return Reminder.objects.filter(
            is_sent=False,
            scheduled_at__lte=timezone.now()
        ).select_related('defect', 'defect__object', 'inspection')

    @staticmethod
    def get_by_defect(defect) -> QuerySet[Reminder]:
        return Reminder.objects.filter(defect=defect)

    @staticmethod
    def delete_unsent_by_defect(defect) -> int:
        deleted, _ = Reminder.objects.filter(defect=defect, is_sent=False).delete()
        return deleted

    @staticmethod
    def get_by_inspection(inspection) -> QuerySet[Reminder]:
        return Reminder.objects.filter(inspection=inspection)

    @staticmethod
    def create(
        reminder_type: str,
        scheduled_at,
        defect=None,
        inspection=None
    ) -> Reminder:
        return Reminder.objects.create(
            defect=defect,
            inspection=inspection,
            reminder_type=reminder_type,
            scheduled_at=scheduled_at
        )

    @staticmethod
    def mark_as_sent(reminder: Reminder) -> Reminder:
        reminder.is_sent = True
        reminder.sent_at = timezone.now()
        reminder.save(update_fields=['is_sent', 'sent_at'])
        return reminder


class RoutingRuleRepository:
    @staticmethod
    def get_by_id(rule_id: int) -> Optional[RoutingRule]:
        return RoutingRule.objects.filter(id=rule_id).select_related(
            'object_type', 'category', 'criticality', 'responsible_role'
        ).first()

    @staticmethod
    def get_by_code(code: str) -> Optional[RoutingRule]:
        return RoutingRule.objects.filter(code=code).select_related(
            'object_type', 'category', 'criticality', 'responsible_role'
        ).first()

    @staticmethod
    def get_active() -> QuerySet[RoutingRule]:
        return RoutingRule.objects.filter(is_active=True).select_related(
            'object_type', 'category', 'criticality', 'responsible_role'
        ).order_by('-priority')

    @staticmethod
    def find_matching_rules(
        object_type=None,
        category=None,
        criticality=None
    ) -> QuerySet[RoutingRule]:
        queryset = RoutingRule.objects.filter(is_active=True)

        filters = Q()

        if object_type:
            filters |= Q(object_type=object_type) | Q(object_type__isnull=True)
        else:
            filters |= Q(object_type__isnull=True)

        if category:
            filters |= Q(category=category) | Q(category__isnull=True)
        else:
            filters |= Q(category__isnull=True)

        if criticality:
            filters |= Q(criticality=criticality) | Q(criticality__isnull=True)
        else:
            filters |= Q(criticality__isnull=True)

        return queryset.filter(filters).select_related(
            'object_type', 'category', 'criticality', 'responsible_role'
        ).order_by('-priority')


class UserNotificationSettingsRepository:
    @staticmethod
    def get_by_user(user) -> Optional[UserNotificationSettings]:
        return UserNotificationSettings.objects.filter(user=user).first()

    @staticmethod
    def get_or_create(user) -> UserNotificationSettings:
        settings, _ = UserNotificationSettings.objects.get_or_create(user=user)
        return settings

    @staticmethod
    def update(settings: UserNotificationSettings, data: dict) -> UserNotificationSettings:
        for field, value in data.items():
            if hasattr(settings, field):
                setattr(settings, field, value)
        settings.save()
        return settings

    @staticmethod
    def get_users_for_digest(frequency: str) -> QuerySet:
        return User.objects.filter(
            notification_settings__email_digest=frequency,
            notification_settings__email_enabled=True
        )
