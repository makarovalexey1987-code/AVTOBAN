import uuid
from django.db import models
from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from django.utils import timezone


class AuditLog(models.Model):
    class Action(models.TextChoices):
        CREATE = 'CREATE', 'Создание'
        UPDATE = 'UPDATE', 'Обновление'
        DELETE = 'DELETE', 'Удаление'
        LOGIN = 'LOGIN', 'Вход в систему'
        LOGOUT = 'LOGOUT', 'Выход из системы'
        IMPORT = 'IMPORT', 'Импорт'
        EXPORT = 'EXPORT', 'Экспорт'
        STATUS_CHANGE = 'STATUS_CHANGE', 'Изменение статуса'
        ASSIGNMENT = 'ASSIGNMENT', 'Назначение'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs',
        verbose_name='Пользователь'
    )
    action = models.CharField(
        max_length=20,
        choices=Action.choices,
        verbose_name='Действие'
    )
    entity_type = models.ForeignKey(
        ContentType,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name='Тип сущности'
    )
    entity_id = models.CharField(
        max_length=255,
        blank=True,
        verbose_name='ID сущности'
    )
    entity_repr = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Представление сущности'
    )
    changes = models.JSONField(
        default=dict,
        blank=True,
        verbose_name='Изменения'
    )
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        verbose_name='IP-адрес'
    )
    user_agent = models.TextField(
        blank=True,
        verbose_name='User Agent'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )

    class Meta:
        db_table = 'audit_logs'
        verbose_name = 'Запись аудита'
        verbose_name_plural = 'Журнал аудита'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['entity_type', 'entity_id']),
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['action', '-created_at']),
            models.Index(fields=['-created_at']),
        ]

    def __str__(self):
        user_str = self.user.email if self.user else 'Система'
        return f'{user_str} - {self.get_action_display()} - {self.entity_repr}'


class ImportJob(models.Model):
    class ImportType(models.TextChoices):
        OBJECTS = 'OBJECTS', 'Объекты'
        DEFECTS = 'DEFECTS', 'Дефекты'
        CONTRACTORS = 'CONTRACTORS', 'Подрядчики'
        USERS = 'USERS', 'Пользователи'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Ожидает'
        VALIDATING = 'VALIDATING', 'Валидация'
        PROCESSING = 'PROCESSING', 'Обработка'
        COMPLETED = 'COMPLETED', 'Завершен'
        FAILED = 'FAILED', 'Ошибка'
        PARTIAL = 'PARTIAL', 'Частично завершен'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(
        max_length=50,
        unique=True,
        verbose_name='Код задания'
    )
    import_type = models.CharField(
        max_length=20,
        choices=ImportType.choices,
        verbose_name='Тип импорта'
    )
    file = models.FileField(
        upload_to='imports/%Y/%m/',
        verbose_name='Файл'
    )
    file_name = models.CharField(
        max_length=255,
        verbose_name='Имя файла'
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        verbose_name='Статус'
    )
    total_rows = models.PositiveIntegerField(
        default=0,
        verbose_name='Всего строк'
    )
    processed_rows = models.PositiveIntegerField(
        default=0,
        verbose_name='Обработано строк'
    )
    success_rows = models.PositiveIntegerField(
        default=0,
        verbose_name='Успешно'
    )
    error_rows = models.PositiveIntegerField(
        default=0,
        verbose_name='С ошибками'
    )
    errors = models.JSONField(
        default=list,
        blank=True,
        verbose_name='Ошибки'
    )
    result_file = models.FileField(
        upload_to='imports/results/%Y/%m/',
        null=True,
        blank=True,
        verbose_name='Файл результатов'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='import_jobs',
        verbose_name='Создал'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )
    started_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Дата начала'
    )
    completed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Дата завершения'
    )

    class Meta:
        db_table = 'import_jobs'
        verbose_name = 'Задание импорта'
        verbose_name_plural = 'Задания импорта'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['code']),
            models.Index(fields=['status', '-created_at']),
            models.Index(fields=['created_by', '-created_at']),
        ]

    def __str__(self):
        return f'{self.code} - {self.get_import_type_display()}'

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = self._generate_code()
        super().save(*args, **kwargs)

    def _generate_code(self):
        year = timezone.now().year
        last_job = ImportJob.objects.filter(
            code__startswith=f'IMP-{year}-'
        ).order_by('-code').first()
        if last_job:
            try:
                last_number = int(last_job.code.split('-')[-1])
                new_number = last_number + 1
            except (ValueError, IndexError):
                new_number = 1
        else:
            new_number = 1
        return f'IMP-{year}-{new_number:05d}'


class ExportJob(models.Model):
    class ExportType(models.TextChoices):
        OBJECTS = 'OBJECTS', 'Объекты'
        DEFECTS = 'DEFECTS', 'Дефекты'
        INSPECTIONS = 'INSPECTIONS', 'Осмотры'
        CONTRACTORS = 'CONTRACTORS', 'Подрядчики'
        USERS = 'USERS', 'Пользователи'
        AUDIT = 'AUDIT', 'Журнал аудита'

    class Format(models.TextChoices):
        XLSX = 'XLSX', 'Excel (XLSX)'
        CSV = 'CSV', 'CSV'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Ожидает'
        PROCESSING = 'PROCESSING', 'Обработка'
        COMPLETED = 'COMPLETED', 'Завершен'
        FAILED = 'FAILED', 'Ошибка'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(
        max_length=50,
        unique=True,
        verbose_name='Код задания'
    )
    export_type = models.CharField(
        max_length=20,
        choices=ExportType.choices,
        verbose_name='Тип экспорта'
    )
    format = models.CharField(
        max_length=10,
        choices=Format.choices,
        default=Format.XLSX,
        verbose_name='Формат'
    )
    filters = models.JSONField(
        default=dict,
        blank=True,
        verbose_name='Фильтры'
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        verbose_name='Статус'
    )
    file = models.FileField(
        upload_to='exports/%Y/%m/',
        null=True,
        blank=True,
        verbose_name='Файл'
    )
    file_size = models.PositiveIntegerField(
        default=0,
        verbose_name='Размер файла'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='export_jobs',
        verbose_name='Создал'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )
    completed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Дата завершения'
    )
    expires_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Срок действия'
    )

    class Meta:
        db_table = 'export_jobs'
        verbose_name = 'Задание экспорта'
        verbose_name_plural = 'Задания экспорта'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['code']),
            models.Index(fields=['status', '-created_at']),
            models.Index(fields=['created_by', '-created_at']),
            models.Index(fields=['expires_at']),
        ]

    def __str__(self):
        return f'{self.code} - {self.get_export_type_display()}'

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = self._generate_code()
        super().save(*args, **kwargs)

    def _generate_code(self):
        year = timezone.now().year
        last_job = ExportJob.objects.filter(
            code__startswith=f'EXP-{year}-'
        ).order_by('-code').first()
        if last_job:
            try:
                last_number = int(last_job.code.split('-')[-1])
                new_number = last_number + 1
            except (ValueError, IndexError):
                new_number = 1
        else:
            new_number = 1
        return f'EXP-{year}-{new_number:05d}'

    @property
    def is_expired(self):
        if self.expires_at:
            return timezone.now() > self.expires_at
        return False


class SystemSetting(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    key = models.CharField(
        max_length=100,
        unique=True,
        verbose_name='Ключ'
    )
    value = models.JSONField(
        default=dict,
        verbose_name='Значение'
    )
    description = models.TextField(
        blank=True,
        verbose_name='Описание'
    )
    is_editable = models.BooleanField(
        default=True,
        verbose_name='Редактируемый'
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='updated_settings',
        verbose_name='Обновил'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Дата обновления'
    )

    class Meta:
        db_table = 'system_settings'
        verbose_name = 'Системная настройка'
        verbose_name_plural = 'Системные настройки'
        ordering = ['key']

    def __str__(self):
        return self.key


class DeadlineConfig(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    criticality = models.OneToOneField(
        'defects.DefectCriticality',
        on_delete=models.CASCADE,
        related_name='deadline_config',
        verbose_name='Критичность'
    )
    response_days = models.PositiveIntegerField(
        verbose_name='Срок реакции (дней)'
    )
    resolution_days = models.PositiveIntegerField(
        verbose_name='Срок устранения (дней)'
    )
    warranty_response_days = models.PositiveIntegerField(
        null=True,
        blank=True,
        verbose_name='Срок реакции для гарантии (дней)',
        help_text='Если задан, используется для дефектов в гарантийном периоде'
    )
    warranty_resolution_days = models.PositiveIntegerField(
        null=True,
        blank=True,
        verbose_name='Срок устранения для гарантии (дней)',
        help_text='Если задан, используется для дефектов в гарантийном периоде'
    )
    reminder_days_before = models.JSONField(
        default=list,
        verbose_name='Напоминания за N дней'
    )
    escalation_days_after = models.PositiveIntegerField(
        default=1,
        verbose_name='Эскалация через N дней после просрочки'
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name='Активен'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Дата обновления'
    )

    class Meta:
        db_table = 'deadline_configs'
        verbose_name = 'Настройка сроков'
        verbose_name_plural = 'Настройки сроков'
        ordering = ['criticality__level']

    def __str__(self):
        return f'Сроки для {self.criticality.name}'

    def save(self, *args, **kwargs):
        if not self.reminder_days_before:
            self.reminder_days_before = [7, 3, 1]
        super().save(*args, **kwargs)
