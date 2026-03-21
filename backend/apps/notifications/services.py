import logging
from typing import Optional, Dict, Any, List
from string import Template
from django.db import transaction
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth import get_user_model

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
from .repositories import (
    NotificationRepository,
    NotificationChannelRepository,
    NotificationTemplateRepository,
    NotificationTypeRepository,
    DeliveryAttemptRepository,
    EscalationRuleRepository,
    ReminderRepository,
    RoutingRuleRepository,
    UserNotificationSettingsRepository,
)

User = get_user_model()
logger = logging.getLogger(__name__)


def get_contractor_recipients(contractor) -> List:
    if not contractor:
        return []

    recipients = list(
        User.objects.filter(
            contractor=contractor,
            is_active=True,
        ).distinct()
    )
    if recipients:
        return recipients

    contractor_name = (getattr(contractor, 'name', '') or '').strip()
    if not contractor_name:
        return []

    return list(
        User.objects.filter(
            organization__icontains=contractor_name,
            is_active=True,
        ).distinct()
    )


class NotificationService:
    def __init__(self):
        self.repository = NotificationRepository()
        self.channel_repository = NotificationChannelRepository()
        self.type_repository = NotificationTypeRepository()
        self.delivery_repository = DeliveryAttemptRepository()
        self.settings_repository = UserNotificationSettingsRepository()

    def _render_template(self, template_str: str, context: Dict[str, Any]) -> str:
        try:
            tmpl = Template(template_str)
            return tmpl.safe_substitute(context)
        except Exception as e:
            logger.error(f'Template rendering error: {e}')
            return template_str

    def _should_send_notification(self, recipient, channel: NotificationChannel) -> bool:
        user_settings = self.settings_repository.get_by_user(recipient)

        if not user_settings:
            return True

        if channel.code == NotificationChannel.ChannelCode.EMAIL:
            if not user_settings.email_enabled:
                return False

            if user_settings.quiet_hours_start and user_settings.quiet_hours_end:
                current_time = timezone.localtime().time()
                if user_settings.quiet_hours_start <= current_time <= user_settings.quiet_hours_end:
                    return False

        if channel.code == NotificationChannel.ChannelCode.IN_APP:
            if not user_settings.in_app_enabled:
                return False

        return True

    @transaction.atomic
    def send(
        self,
        recipient,
        notification_type_code: str,
        context: Dict[str, Any],
        related_object=None
    ) -> Optional[Notification]:
        notification_type = self.type_repository.get_by_code(notification_type_code)

        if not notification_type or not notification_type.is_active:
            logger.warning(f'Notification type not found or inactive: {notification_type_code}')
            return None

        template = notification_type.template
        if not template or not template.is_active:
            logger.warning(f'Template not found or inactive for type: {notification_type_code}')
            return None

        channel = template.channel
        if not channel or not channel.is_active:
            logger.warning(f'Channel not found or inactive for template: {template.code}')
            return None

        if not self._should_send_notification(recipient, channel):
            logger.info(f'Notification blocked by user settings: {recipient.email}')
            return None

        subject = self._render_template(template.subject_template, context)
        body = self._render_template(template.body_template, context)

        notification = self.repository.create(
            recipient=recipient,
            notification_type=notification_type,
            channel=channel,
            subject=subject,
            body=body,
            related_object=related_object,
            is_legally_significant=template.is_legally_significant
        )

        self._deliver(notification)

        return notification

    @transaction.atomic
    def send_legally_significant(
        self,
        recipient,
        notification_type_code: str,
        context: Dict[str, Any],
        related_object=None
    ) -> Optional[Notification]:
        notification_type = self.type_repository.get_by_code(notification_type_code)

        if not notification_type or not notification_type.is_active:
            logger.warning(f'Notification type not found or inactive: {notification_type_code}')
            return None

        template = notification_type.template
        if not template or not template.is_active:
            logger.warning(f'Template not found or inactive for type: {notification_type_code}')
            return None

        channel = template.channel
        if not channel or not channel.is_active:
            logger.warning(f'Channel not found or inactive for template: {template.code}')
            return None

        subject = self._render_template(template.subject_template, context)
        body = self._render_template(template.body_template, context)

        notification = self.repository.create(
            recipient=recipient,
            notification_type=notification_type,
            channel=channel,
            subject=subject,
            body=body,
            related_object=related_object,
            is_legally_significant=True
        )

        self._deliver(notification)

        return notification

    def _deliver(self, notification: Notification) -> bool:
        channel = notification.channel

        attempt = self.delivery_repository.create(
            notification=notification,
            status=DeliveryAttempt.Status.PENDING
        )

        try:
            if channel.code == NotificationChannel.ChannelCode.EMAIL:
                success = self._send_email(notification)
            elif channel.code == NotificationChannel.ChannelCode.IN_APP:
                success = True
            elif channel.code == NotificationChannel.ChannelCode.SMS:
                success = self._send_sms(notification)
            else:
                success = False

            if success:
                attempt.status = DeliveryAttempt.Status.SENT
                attempt.save(update_fields=['status'])
                self.repository.mark_as_sent(notification)
                return True
            else:
                attempt.status = DeliveryAttempt.Status.FAILED
                attempt.error_message = 'Delivery failed'
                attempt.save(update_fields=['status', 'error_message'])
                return False

        except Exception as e:
            logger.error(f'Delivery error for notification {notification.id}: {e}')
            attempt.status = DeliveryAttempt.Status.FAILED
            attempt.error_message = str(e)
            attempt.save(update_fields=['status', 'error_message'])
            return False

    def _send_email(self, notification: Notification) -> bool:
        try:
            send_mail(
                subject=notification.subject,
                message=notification.body,
                from_email=settings.DEFAULT_FROM_EMAIL if hasattr(settings, 'DEFAULT_FROM_EMAIL') else None,
                recipient_list=[notification.recipient.email],
                fail_silently=False
            )
            return True
        except Exception as e:
            logger.error(f'Email sending error: {e}')
            return False

    def _send_sms(self, notification: Notification) -> bool:
        logger.info(f'SMS sending not implemented: {notification.id}')
        return False

    def mark_as_read(self, notification: Notification, user) -> Notification:
        if notification.recipient != user:
            raise PermissionError('Cannot mark notification as read for another user')
        return self.repository.mark_as_read(notification)

    def mark_all_as_read(self, user) -> int:
        return self.repository.mark_all_as_read(user)

    def retry_delivery(self, notification: Notification) -> bool:
        if notification.is_sent:
            return True

        last_attempt = self.delivery_repository.get_last_attempt(notification)
        if last_attempt and last_attempt.attempt_number >= 3:
            logger.warning(f'Max retry attempts reached for notification {notification.id}')
            return False

        return self._deliver(notification)

    def get_unread_count(self, user) -> int:
        return self.repository.get_unread_count(user)


class ReminderService:
    def __init__(self):
        self.repository = ReminderRepository()
        self.notification_service = NotificationService()

    @transaction.atomic
    def create_reminder(
        self,
        reminder_type: str,
        scheduled_at,
        defect=None,
        inspection=None
    ) -> Reminder:
        if not defect and not inspection:
            raise ValueError('Either defect or inspection must be provided')

        return self.repository.create(
            reminder_type=reminder_type,
            scheduled_at=scheduled_at,
            defect=defect,
            inspection=inspection
        )

    def check_deadlines(self) -> List[Dict[str, Any]]:
        from datetime import timedelta

        results = []
        now = timezone.now()

        deadline_checks = [
            {
                'type': Reminder.ReminderType.RESPONSE_DEADLINE,
                'days_before': [3, 1, 0],
            },
            {
                'type': Reminder.ReminderType.RESOLUTION_DEADLINE,
                'days_before': [7, 3, 1, 0],
            },
            {
                'type': Reminder.ReminderType.INSPECTION_DATE,
                'days_before': [1, 0],
            },
        ]

        for check in deadline_checks:
            for days in check['days_before']:
                target_date = now + timedelta(days=days)
                results.append({
                    'type': check['type'],
                    'target_date': target_date,
                    'days_before': days
                })

        return results

    def _scheduled_at_for_deadline(self, deadline, days_before: int):
        """Дата/время напоминания: 9:00 в день (deadline - days_before)."""
        from datetime import datetime, time, timedelta
        target_date = deadline - timedelta(days=days_before)
        dt = datetime.combine(target_date, time(9, 0))
        return timezone.make_aware(dt) if timezone.is_naive(dt) else dt

    @transaction.atomic
    def schedule_reminders_for_defect(self, defect) -> int:
        """Создаёт напоминания по response_deadline и resolution_deadline (7, 3, 1, 0 дней до срока)."""
        from datetime import timedelta

        created = 0
        now = timezone.now()
        days_before = [7, 3, 1, 0]

        for deadline_field, reminder_type in [
            ('response_deadline', Reminder.ReminderType.RESPONSE_DEADLINE),
            ('resolution_deadline', Reminder.ReminderType.RESOLUTION_DEADLINE),
        ]:
            deadline = getattr(defect, deadline_field, None)
            if not deadline:
                continue
            for days in days_before:
                scheduled_at = self._scheduled_at_for_deadline(deadline, days)
                if scheduled_at < now:
                    continue
                self.repository.create(
                    reminder_type=reminder_type,
                    scheduled_at=scheduled_at,
                    defect=defect,
                    inspection=None
                )
                created += 1

        return created

    @transaction.atomic
    def reschedule_defect_reminders(self, defect) -> int:
        """Удаляет неотправленные напоминания по дефекту и создаёт новые по актуальным срокам."""
        self.repository.delete_unsent_by_defect(defect)
        return self.schedule_reminders_for_defect(defect)

    @transaction.atomic
    def send_reminders(self) -> int:
        pending_reminders = self.repository.get_pending()
        sent_count = 0

        for reminder in pending_reminders:
            try:
                if reminder.defect:
                    defect = reminder.defect
                    recipient = defect.assigned_to or (
                        defect.object.responsible_user if getattr(defect, 'object_id', None) and defect.object else None
                    )
                    if recipient is None:
                        logger.warning(
                            'Reminder %s: defect %s has no assigned_to and no object.responsible_user, skip',
                            reminder.id, defect.code if hasattr(defect, 'code') else defect.id
                        )
                        continue
                    context = {
                        'defect_code': defect.code if hasattr(defect, 'code') else str(defect.id),
                        'reminder_type': reminder.get_reminder_type_display(),
                    }
                    notification_type_code = f'REMINDER_{reminder.reminder_type}'
                elif reminder.inspection:
                    recipient = getattr(reminder.inspection, 'created_by', None)
                    if recipient is None:
                        logger.warning(
                            'Reminder %s: inspection %s has no created_by, skip',
                            reminder.id, reminder.inspection.id
                        )
                        continue
                    context = {
                        'inspection_id': str(reminder.inspection.id),
                        'reminder_type': reminder.get_reminder_type_display(),
                    }
                    notification_type_code = f'REMINDER_{reminder.reminder_type}'
                else:
                    continue

                self.notification_service.send(
                    recipient=recipient,
                    notification_type_code=notification_type_code,
                    context=context,
                    related_object=reminder.defect or reminder.inspection
                )

                self.repository.mark_as_sent(reminder)
                sent_count += 1

            except Exception as e:
                logger.error(f'Error sending reminder {reminder.id}: {e}')

        return sent_count


class EscalationService:
    def __init__(self):
        self.repository = EscalationRuleRepository()
        self.notification_service = NotificationService()

    def check_escalations(self) -> List[Dict[str, Any]]:
        from datetime import timedelta

        escalations = []
        now = timezone.now()
        active_rules = self.repository.get_active()

        for rule in active_rules:
            escalations.append({
                'rule': rule,
                'trigger_date': now - timedelta(days=rule.trigger_days),
                'trigger_type': rule.trigger_type
            })

        return escalations

    def get_defects_for_rule(self, rule: EscalationRule) -> List:
        """Возвращает дефекты по правилу: с назначенным подрядчиком, не закрытые."""
        from datetime import timedelta
        from apps.defects.models import Defect

        today = timezone.now().date()
        base_qs = Defect.objects.filter(
            is_deleted=False,
            assigned_contractor__isnull=False,
            status__is_final=False
        )

        if rule.trigger_type == EscalationRule.TriggerType.NO_RESPONSE:
            return list(base_qs.filter(
                status__code__in=['ASSIGNED', 'NO_RESPONSE'],
                response_deadline__isnull=False,
                response_deadline__lte=today - timedelta(days=rule.trigger_days)
            ))
        if rule.trigger_type == EscalationRule.TriggerType.DEADLINE_APPROACHING:
            end_date = today + timedelta(days=rule.trigger_days)
            return list(base_qs.filter(
                resolution_deadline__isnull=False,
                resolution_deadline__gte=today,
                resolution_deadline__lte=end_date
            ))
        if rule.trigger_type == EscalationRule.TriggerType.DEADLINE_EXCEEDED:
            return list(base_qs.filter(
                resolution_deadline__isnull=False,
                resolution_deadline__lte=today - timedelta(days=rule.trigger_days)
            ))
        return []

    @transaction.atomic
    def escalate(self, defect, rule: EscalationRule) -> bool:
        try:
            from apps.users.models import UserRole

            users_with_role = User.objects.filter(
                user_roles__role=rule.escalate_to_role
            ).distinct()

            context = {
                'defect_code': defect.code if hasattr(defect, 'code') else str(defect.id),
                'escalation_reason': rule.get_trigger_type_display(),
                'rule_name': rule.name,
            }

            notification_type_code = rule.notification_type.code if rule.notification_type_id else 'ESCALATION'
            for user in users_with_role:
                self.notification_service.send(
                    recipient=user,
                    notification_type_code=notification_type_code,
                    context=context,
                    related_object=defect
                )

            return True

        except Exception as e:
            logger.error(f'Escalation error for defect {defect}: {e}')
            return False


class RoutingService:
    def __init__(self):
        self.repository = RoutingRuleRepository()
        self.notification_service = NotificationService()

    def resolve_route(self, defect) -> Optional[RoutingRule]:
        object_type = None
        category = None
        criticality = None

        if hasattr(defect, 'object') and defect.object:
            object_type = defect.object.object_type if hasattr(defect.object, 'object_type') else None

        if hasattr(defect, 'category'):
            category = defect.category

        if hasattr(defect, 'criticality'):
            criticality = defect.criticality

        matching_rules = self.repository.find_matching_rules(
            object_type=object_type,
            category=category,
            criticality=criticality
        )

        best_rule = None
        best_score = -1

        for rule in matching_rules:
            score = 0

            if rule.object_type and rule.object_type == object_type:
                score += 4
            if rule.category and rule.category == category:
                score += 2
            if rule.criticality and rule.criticality == criticality:
                score += 1

            if score > best_score:
                best_score = score
                best_rule = rule

        return best_rule

    @transaction.atomic
    def reassign(self, defect, user, assigned_by) -> bool:
        try:
            if hasattr(defect, 'assigned_to'):
                old_assignee = defect.assigned_to
                defect.assigned_to = user
                defect.save(update_fields=['assigned_to'])

                context = {
                    'defect_code': defect.code if hasattr(defect, 'code') else str(defect.id),
                    'assigned_by': assigned_by.get_full_name() or assigned_by.email,
                }

                self.notification_service.send(
                    recipient=user,
                    notification_type_code='DEFECT_ASSIGNED',
                    context=context,
                    related_object=defect
                )

                if old_assignee and old_assignee != user:
                    self.notification_service.send(
                        recipient=old_assignee,
                        notification_type_code='DEFECT_REASSIGNED',
                        context=context,
                        related_object=defect
                    )

                return True

            return False

        except Exception as e:
            logger.error(f'Reassignment error for defect {defect}: {e}')
            return False
