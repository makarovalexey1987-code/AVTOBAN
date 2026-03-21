"""
Создание тестового уведомления для инспектора.
Запуск: python manage.py add_test_notification [--username inspector]
"""
from django.utils import timezone
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from apps.notifications.models import Notification, NotificationType, NotificationChannel


class Command(BaseCommand):
    help = "Создать тестовое уведомление для указанного пользователя (по умолчанию inspector)"

    def add_arguments(self, parser):
        parser.add_argument(
            '--username',
            type=str,
            default='inspector',
            help='Имя пользователя-получателя (по умолчанию: inspector)',
        )

    def handle(self, *args, **options):
        User = get_user_model()
        username = options['username']

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            self.stdout.write(self.style.ERROR(f'Пользователь с username="{username}" не найден.'))
            return

        channel = NotificationChannel.objects.filter(code='IN_APP', is_active=True).first()
        if not channel:
            channel = NotificationChannel.objects.filter(is_active=True).first()
        if not channel:
            self.stdout.write(self.style.ERROR('Нет активных каналов уведомлений. Запустите seed_reference_data.'))
            return

        notification_type = NotificationType.objects.filter(code='DEFECT_CREATED', is_active=True).first()
        if not notification_type:
            notification_type = NotificationType.objects.filter(is_active=True).first()
        if not notification_type:
            self.stdout.write(self.style.ERROR('Нет активных типов уведомлений. Запустите seed_reference_data.'))
            return

        notification = Notification.objects.create(
            recipient=user,
            notification_type=notification_type,
            channel=channel,
            subject='Тестовое уведомление',
            body='Это тестовое уведомление создано для проверки отображения в интерфейсе.',
            is_read=False,
            is_sent=True,
            sent_at=timezone.now(),
            is_legally_significant=False,
        )

        self.stdout.write(
            self.style.SUCCESS(f'Создано уведомление id={notification.id} для {user.get_full_name() or username}')
        )
