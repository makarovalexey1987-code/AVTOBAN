import logging
from datetime import timedelta
from celery import shared_task
from django.utils import timezone
from django.db import transaction

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_notification_task(self, notification_id: int):
    from .models import Notification
    from .services import NotificationService

    try:
        notification = Notification.objects.select_related(
            'recipient', 'notification_type', 'channel'
        ).get(id=notification_id)

        service = NotificationService()
        success = service._deliver(notification)

        if not success:
            raise Exception('Delivery failed')

        return {'status': 'success', 'notification_id': notification_id}

    except Notification.DoesNotExist:
        logger.error(f'Notification not found: {notification_id}')
        return {'status': 'error', 'message': 'Notification not found'}

    except Exception as e:
        logger.error(f'Send notification error: {e}')
        self.retry(exc=e)


@shared_task
def check_deadlines_task():
    from .services import ReminderService

    try:
        service = ReminderService()
        results = service.check_deadlines()

        logger.info(f'Deadline check completed: {len(results)} checks performed')
        return {'status': 'success', 'checks_count': len(results)}

    except Exception as e:
        logger.error(f'Deadline check error: {e}')
        return {'status': 'error', 'message': str(e)}


@shared_task
def send_reminders_task():
    from .services import ReminderService

    try:
        service = ReminderService()
        sent_count = service.send_reminders()

        logger.info(f'Reminders sent: {sent_count}')
        return {'status': 'success', 'sent_count': sent_count}

    except Exception as e:
        logger.error(f'Send reminders error: {e}')
        return {'status': 'error', 'message': str(e)}


@shared_task
def escalate_overdue_task():
    from .models import EscalationRule
    from .services import EscalationService

    try:
        service = EscalationService()
        active_rules = list(service.repository.get_active())
        escalated_count = 0
        escalated_defect_rule = set()

        for rule in active_rules:
            defects = service.get_defects_for_rule(rule)
            for defect in defects:
                key = (defect.id, rule.id)
                if key in escalated_defect_rule:
                    continue
                if service.escalate(defect, rule):
                    escalated_defect_rule.add(key)
                    escalated_count += 1

        logger.info(f'Escalation check completed: {escalated_count} escalations')
        return {'status': 'success', 'escalated_count': escalated_count}

    except Exception as e:
        logger.error(f'Escalation error: {e}')
        return {'status': 'error', 'message': str(e)}


@shared_task
def send_daily_digest_task():
    from django.contrib.auth import get_user_model
    from .models import Notification, UserNotificationSettings
    from .services import NotificationService

    User = get_user_model()

    try:
        users_for_digest = User.objects.filter(
            notification_settings__email_digest=UserNotificationSettings.DigestFrequency.DAILY,
            notification_settings__email_enabled=True
        ).distinct()

        sent_count = 0
        yesterday = timezone.now() - timedelta(days=1)

        for user in users_for_digest:
            unread_notifications = Notification.objects.filter(
                recipient=user,
                is_read=False,
                created_at__gte=yesterday
            ).select_related('notification_type')

            if unread_notifications.exists():
                notification_summaries = []
                for notification in unread_notifications[:10]:
                    notification_summaries.append({
                        'type': notification.notification_type.name,
                        'subject': notification.subject,
                        'created_at': notification.created_at.isoformat()
                    })

                service = NotificationService()
                service.send(
                    recipient=user,
                    notification_type_code='DAILY_DIGEST',
                    context={
                        'notifications_count': unread_notifications.count(),
                        'notifications': notification_summaries
                    }
                )
                sent_count += 1

        logger.info(f'Daily digest sent to {sent_count} users')
        return {'status': 'success', 'sent_count': sent_count}

    except Exception as e:
        logger.error(f'Daily digest error: {e}')
        return {'status': 'error', 'message': str(e)}


@shared_task
def send_weekly_digest_task():
    from django.contrib.auth import get_user_model
    from .models import Notification, UserNotificationSettings
    from .services import NotificationService

    User = get_user_model()

    try:
        users_for_digest = User.objects.filter(
            notification_settings__email_digest=UserNotificationSettings.DigestFrequency.WEEKLY,
            notification_settings__email_enabled=True
        ).distinct()

        sent_count = 0
        week_ago = timezone.now() - timedelta(days=7)

        for user in users_for_digest:
            unread_notifications = Notification.objects.filter(
                recipient=user,
                is_read=False,
                created_at__gte=week_ago
            ).select_related('notification_type')

            if unread_notifications.exists():
                notification_summaries = []
                for notification in unread_notifications[:20]:
                    notification_summaries.append({
                        'type': notification.notification_type.name,
                        'subject': notification.subject,
                        'created_at': notification.created_at.isoformat()
                    })

                service = NotificationService()
                service.send(
                    recipient=user,
                    notification_type_code='WEEKLY_DIGEST',
                    context={
                        'notifications_count': unread_notifications.count(),
                        'notifications': notification_summaries
                    }
                )
                sent_count += 1

        logger.info(f'Weekly digest sent to {sent_count} users')
        return {'status': 'success', 'sent_count': sent_count}

    except Exception as e:
        logger.error(f'Weekly digest error: {e}')
        return {'status': 'error', 'message': str(e)}


@shared_task
def cleanup_old_notifications_task(days: int = 90):
    from .models import Notification, DeliveryAttempt

    try:
        cutoff_date = timezone.now() - timedelta(days=days)

        with transaction.atomic():
            old_notifications = Notification.objects.filter(
                created_at__lt=cutoff_date,
                is_read=True,
                is_legally_significant=False
            )

            deleted_attempts = DeliveryAttempt.objects.filter(
                notification__in=old_notifications
            ).delete()

            deleted_notifications = old_notifications.delete()

        logger.info(
            f'Cleanup completed: {deleted_notifications[0]} notifications, '
            f'{deleted_attempts[0]} delivery attempts deleted'
        )

        return {
            'status': 'success',
            'deleted_notifications': deleted_notifications[0],
            'deleted_attempts': deleted_attempts[0]
        }

    except Exception as e:
        logger.error(f'Cleanup error: {e}')
        return {'status': 'error', 'message': str(e)}


@shared_task
def retry_failed_notifications_task():
    from .models import Notification, DeliveryAttempt
    from .services import NotificationService

    try:
        failed_notifications = Notification.objects.filter(
            is_sent=False,
            delivery_attempts__status=DeliveryAttempt.Status.FAILED
        ).exclude(
            delivery_attempts__attempt_number__gte=3
        ).distinct()

        service = NotificationService()
        retried_count = 0
        success_count = 0

        for notification in failed_notifications:
            retried_count += 1
            if service.retry_delivery(notification):
                success_count += 1

        logger.info(f'Retry completed: {success_count}/{retried_count} successful')

        return {
            'status': 'success',
            'retried_count': retried_count,
            'success_count': success_count
        }

    except Exception as e:
        logger.error(f'Retry failed notifications error: {e}')
        return {'status': 'error', 'message': str(e)}
