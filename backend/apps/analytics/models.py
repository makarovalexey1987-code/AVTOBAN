import uuid
from django.db import models
from django.conf import settings


class AnalyticsSnapshot(models.Model):
    class SnapshotType(models.TextChoices):
        DAILY = 'DAILY', 'Ежедневный'
        WEEKLY = 'WEEKLY', 'Еженедельный'
        MONTHLY = 'MONTHLY', 'Ежемесячный'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    snapshot_type = models.CharField(
        max_length=20,
        choices=SnapshotType.choices,
        verbose_name='Тип снимка'
    )
    snapshot_date = models.DateField(verbose_name='Дата снимка', db_index=True)
    data = models.JSONField(default=dict, verbose_name='Данные')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')

    class Meta:
        db_table = 'analytics_snapshots'
        verbose_name = 'Снимок аналитики'
        verbose_name_plural = 'Снимки аналитики'
        ordering = ['-snapshot_date', '-created_at']
        indexes = [
            models.Index(fields=['snapshot_type', 'snapshot_date']),
        ]
        unique_together = ['snapshot_type', 'snapshot_date']

    def __str__(self):
        return f'{self.get_snapshot_type_display()} - {self.snapshot_date}'


class DashboardWidget(models.Model):
    class WidgetType(models.TextChoices):
        COUNTER = 'COUNTER', 'Счетчик'
        CHART = 'CHART', 'График'
        TABLE = 'TABLE', 'Таблица'
        LIST = 'LIST', 'Список'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, verbose_name='Наименование')
    code = models.CharField(max_length=100, unique=True, verbose_name='Код')
    widget_type = models.CharField(
        max_length=20,
        choices=WidgetType.choices,
        verbose_name='Тип виджета'
    )
    config = models.JSONField(default=dict, verbose_name='Конфигурация')
    default_position = models.JSONField(
        default=dict,
        verbose_name='Позиция по умолчанию'
    )
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'dashboard_widgets'
        verbose_name = 'Виджет дашборда'
        verbose_name_plural = 'Виджеты дашборда'
        ordering = ['name']

    def __str__(self):
        return f'{self.code} - {self.name}'


class UserDashboard(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='dashboard',
        verbose_name='Пользователь'
    )
    widgets = models.JSONField(default=list, verbose_name='Виджеты')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'user_dashboards'
        verbose_name = 'Дашборд пользователя'
        verbose_name_plural = 'Дашборды пользователей'

    def __str__(self):
        return f'Дашборд - {self.user.email}'
