from django.db import models
from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType


class NotificationChannel(models.Model):
    class ChannelCode(models.TextChoices):
        EMAIL = 'EMAIL', 'Email'
        IN_APP = 'IN_APP', 'В приложении'
        SMS = 'SMS', 'SMS'

    name = models.CharField(max_length=100, verbose_name='Название')
    code = models.CharField(
        max_length=20,
        choices=ChannelCode.choices,
        unique=True,
        verbose_name='Код'
    )
    is_active = models.BooleanField(default=True, verbose_name='Активен')

    class Meta:
        db_table = 'notification_channels'
        verbose_name = 'Канал уведомлений'
        verbose_name_plural = 'Каналы уведомлений'
        ordering = ['name']

    def __str__(self):
        return self.name


class NotificationTemplate(models.Model):
    name = models.CharField(max_length=255, verbose_name='Название')
    code = models.CharField(max_length=100, unique=True, verbose_name='Код')
    channel = models.ForeignKey(
        NotificationChannel,
        on_delete=models.PROTECT,
        related_name='templates',
        verbose_name='Канал'
    )
    subject_template = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Шаблон темы'
    )
    body_template = models.TextField(verbose_name='Шаблон текста')
    is_legally_significant = models.BooleanField(
        default=False,
        verbose_name='Юридически значимое'
    )
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'notification_templates'
        verbose_name = 'Шаблон уведомления'
        verbose_name_plural = 'Шаблоны уведомлений'
        ordering = ['name']
        indexes = [
            models.Index(fields=['code']),
            models.Index(fields=['channel', 'is_active']),
        ]

    def __str__(self):
        return f'{self.name} ({self.code})'


class NotificationType(models.Model):
    name = models.CharField(max_length=255, verbose_name='Название')
    code = models.CharField(max_length=100, unique=True, verbose_name='Код')
    template = models.ForeignKey(
        NotificationTemplate,
        on_delete=models.PROTECT,
        related_name='notification_types',
        verbose_name='Шаблон'
    )
    description = models.TextField(blank=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активен')

    class Meta:
        db_table = 'notification_types'
        verbose_name = 'Тип уведомления'
        verbose_name_plural = 'Типы уведомлений'
        ordering = ['name']
        indexes = [
            models.Index(fields=['code']),
        ]

    def __str__(self):
        return self.name


class Notification(models.Model):
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
        verbose_name='Получатель'
    )
    notification_type = models.ForeignKey(
        NotificationType,
        on_delete=models.PROTECT,
        related_name='notifications',
        verbose_name='Тип уведомления'
    )
    channel = models.ForeignKey(
        NotificationChannel,
        on_delete=models.PROTECT,
        related_name='notifications',
        verbose_name='Канал'
    )
    subject = models.CharField(max_length=500, blank=True, verbose_name='Тема')
    body = models.TextField(verbose_name='Текст')
    related_object_type = models.ForeignKey(
        ContentType,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name='Тип связанного объекта'
    )
    # CharField: GenericForeignKey должен хранить PK связанного объекта; у Defect/Inspection и др. — UUID.
    related_object_id = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        verbose_name='ID связанного объекта',
    )
    related_object = GenericForeignKey('related_object_type', 'related_object_id')
    is_read = models.BooleanField(default=False, verbose_name='Прочитано')
    read_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата прочтения')
    is_sent = models.BooleanField(default=False, verbose_name='Отправлено')
    sent_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата отправки')
    is_legally_significant = models.BooleanField(
        default=False,
        verbose_name='Юридически значимое'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')

    class Meta:
        db_table = 'notifications'
        verbose_name = 'Уведомление'
        verbose_name_plural = 'Уведомления'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['recipient', '-created_at']),
            models.Index(fields=['recipient', 'is_read']),
            models.Index(fields=['notification_type']),
            models.Index(fields=['channel']),
            models.Index(fields=['is_sent']),
            models.Index(fields=['related_object_type', 'related_object_id']),
        ]

    def __str__(self):
        return f'{self.notification_type.name} -> {self.recipient.email}'


class DeliveryAttempt(models.Model):
    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Ожидает'
        SENT = 'SENT', 'Отправлено'
        DELIVERED = 'DELIVERED', 'Доставлено'
        FAILED = 'FAILED', 'Ошибка'
        BOUNCED = 'BOUNCED', 'Отклонено'

    notification = models.ForeignKey(
        Notification,
        on_delete=models.CASCADE,
        related_name='delivery_attempts',
        verbose_name='Уведомление'
    )
    attempt_number = models.PositiveIntegerField(verbose_name='Номер попытки')
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        verbose_name='Статус'
    )
    error_message = models.TextField(blank=True, verbose_name='Сообщение об ошибке')
    attempted_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата попытки')

    class Meta:
        db_table = 'delivery_attempts'
        verbose_name = 'Попытка доставки'
        verbose_name_plural = 'Попытки доставки'
        ordering = ['-attempted_at']
        indexes = [
            models.Index(fields=['notification', '-attempted_at']),
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f'{self.notification_id} - Попытка {self.attempt_number} ({self.status})'


class EscalationRule(models.Model):
    class TriggerType(models.TextChoices):
        NO_RESPONSE = 'NO_RESPONSE', 'Нет ответа'
        DEADLINE_APPROACHING = 'DEADLINE_APPROACHING', 'Приближается срок'
        DEADLINE_EXCEEDED = 'DEADLINE_EXCEEDED', 'Срок превышен'

    name = models.CharField(max_length=255, verbose_name='Название')
    code = models.CharField(max_length=100, unique=True, verbose_name='Код')
    trigger_type = models.CharField(
        max_length=30,
        choices=TriggerType.choices,
        verbose_name='Тип триггера'
    )
    trigger_days = models.PositiveIntegerField(verbose_name='Дней до срабатывания')
    escalate_to_role = models.ForeignKey(
        'users.Role',
        on_delete=models.PROTECT,
        related_name='escalation_rules',
        verbose_name='Эскалировать на роль'
    )
    notification_type = models.ForeignKey(
        NotificationType,
        on_delete=models.PROTECT,
        related_name='escalation_rules',
        verbose_name='Тип уведомления'
    )
    is_active = models.BooleanField(default=True, verbose_name='Активен')

    class Meta:
        db_table = 'escalation_rules'
        verbose_name = 'Правило эскалации'
        verbose_name_plural = 'Правила эскалации'
        ordering = ['name']
        indexes = [
            models.Index(fields=['trigger_type', 'is_active']),
        ]

    def __str__(self):
        return self.name


class Reminder(models.Model):
    class ReminderType(models.TextChoices):
        RESPONSE_DEADLINE = 'RESPONSE_DEADLINE', 'Срок ответа'
        RESOLUTION_DEADLINE = 'RESOLUTION_DEADLINE', 'Срок устранения'
        INSPECTION_DATE = 'INSPECTION_DATE', 'Дата осмотра'

    defect = models.ForeignKey(
        'defects.Defect',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='reminders',
        verbose_name='Дефект'
    )
    inspection = models.ForeignKey(
        'inspections.Inspection',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='reminders',
        verbose_name='Осмотр'
    )
    reminder_type = models.CharField(
        max_length=30,
        choices=ReminderType.choices,
        verbose_name='Тип напоминания'
    )
    scheduled_at = models.DateTimeField(verbose_name='Запланировано на')
    sent_at = models.DateTimeField(null=True, blank=True, verbose_name='Отправлено')
    is_sent = models.BooleanField(default=False, verbose_name='Отправлено')

    class Meta:
        db_table = 'reminders'
        verbose_name = 'Напоминание'
        verbose_name_plural = 'Напоминания'
        ordering = ['scheduled_at']
        indexes = [
            models.Index(fields=['scheduled_at', 'is_sent']),
            models.Index(fields=['defect']),
            models.Index(fields=['inspection']),
        ]

    def __str__(self):
        target = self.defect or self.inspection
        return f'{self.get_reminder_type_display()} - {target}'


class RoutingRule(models.Model):
    name = models.CharField(max_length=255, verbose_name='Название')
    code = models.CharField(max_length=100, unique=True, verbose_name='Код')
    object_type = models.ForeignKey(
        'objects.ObjectType',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='routing_rules',
        verbose_name='Тип объекта'
    )
    category = models.ForeignKey(
        'defects.DefectCategory',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='routing_rules',
        verbose_name='Категория дефекта'
    )
    criticality = models.ForeignKey(
        'defects.DefectCriticality',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='routing_rules',
        verbose_name='Критичность'
    )
    responsible_role = models.ForeignKey(
        'users.Role',
        on_delete=models.PROTECT,
        related_name='routing_rules',
        verbose_name='Ответственная роль'
    )
    priority = models.PositiveIntegerField(default=0, verbose_name='Приоритет')
    is_active = models.BooleanField(default=True, verbose_name='Активен')

    class Meta:
        db_table = 'routing_rules'
        verbose_name = 'Правило маршрутизации'
        verbose_name_plural = 'Правила маршрутизации'
        ordering = ['-priority', 'name']
        indexes = [
            models.Index(fields=['is_active', '-priority']),
            models.Index(fields=['object_type']),
            models.Index(fields=['category']),
            models.Index(fields=['criticality']),
        ]

    def __str__(self):
        return self.name


class UserNotificationSettings(models.Model):
    class DigestFrequency(models.TextChoices):
        INSTANT = 'INSTANT', 'Мгновенно'
        DAILY = 'DAILY', 'Ежедневно'
        WEEKLY = 'WEEKLY', 'Еженедельно'
        NONE = 'NONE', 'Отключено'

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notification_settings',
        verbose_name='Пользователь'
    )
    email_enabled = models.BooleanField(default=True, verbose_name='Email включен')
    in_app_enabled = models.BooleanField(default=True, verbose_name='Уведомления в приложении')
    email_digest = models.CharField(
        max_length=20,
        choices=DigestFrequency.choices,
        default=DigestFrequency.INSTANT,
        verbose_name='Частота email-дайджеста'
    )
    quiet_hours_start = models.TimeField(
        null=True,
        blank=True,
        verbose_name='Начало тихих часов'
    )
    quiet_hours_end = models.TimeField(
        null=True,
        blank=True,
        verbose_name='Конец тихих часов'
    )

    class Meta:
        db_table = 'user_notification_settings'
        verbose_name = 'Настройки уведомлений пользователя'
        verbose_name_plural = 'Настройки уведомлений пользователей'

    def __str__(self):
        return f'Настройки уведомлений: {self.user.email}'
