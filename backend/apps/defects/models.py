import uuid
from django.db import models
from django.conf import settings
from django.utils import timezone


class DefectCategory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, verbose_name='Наименование')
    code = models.CharField(max_length=50, unique=True, verbose_name='Код')
    work_type = models.CharField(
        max_length=255,
        blank=True,
        default='',
        verbose_name='Тип работ для матрицы ответственности',
        help_text='Связь с типом работ ObjectContractor для автопривязки подрядчика'
    )
    description = models.TextField(blank=True, verbose_name='Описание')
    parent = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='children',
        verbose_name='Родительская категория'
    )
    is_active = models.BooleanField(default=True, verbose_name='Активна')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'defect_categories'
        verbose_name = 'Категория дефекта'
        verbose_name_plural = 'Категории дефектов'
        ordering = ['name']

    def __str__(self):
        return f'{self.code} - {self.name}'

    def get_full_path(self):
        if self.parent:
            return f'{self.parent.get_full_path()} / {self.name}'
        return self.name


class DefectCriticality(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, verbose_name='Наименование')
    code = models.CharField(max_length=50, unique=True, verbose_name='Код')
    level = models.PositiveIntegerField(verbose_name='Уровень')
    color = models.CharField(max_length=7, default='#000000', verbose_name='Цвет')
    response_days = models.PositiveIntegerField(verbose_name='Срок реакции (дней)')
    resolution_days = models.PositiveIntegerField(verbose_name='Срок устранения (дней)')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'defect_criticalities'
        verbose_name = 'Критичность дефекта'
        verbose_name_plural = 'Уровни критичности'
        ordering = ['level']

    def __str__(self):
        return f'{self.code} - {self.name}'


class DefectStatus(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, verbose_name='Наименование')
    code = models.CharField(max_length=50, unique=True, verbose_name='Код')
    color = models.CharField(max_length=7, default='#000000', verbose_name='Цвет')
    order = models.PositiveIntegerField(default=0, verbose_name='Порядок')
    is_initial = models.BooleanField(default=False, verbose_name='Начальный статус')
    is_final = models.BooleanField(default=False, verbose_name='Конечный статус')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'defect_statuses'
        verbose_name = 'Статус дефекта'
        verbose_name_plural = 'Статусы дефектов'
        ordering = ['order']

    def __str__(self):
        return f'{self.code} - {self.name}'


class StatusTransition(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    from_status = models.ForeignKey(
        DefectStatus,
        on_delete=models.CASCADE,
        related_name='transitions_from',
        verbose_name='Из статуса'
    )
    to_status = models.ForeignKey(
        DefectStatus,
        on_delete=models.CASCADE,
        related_name='transitions_to',
        verbose_name='В статус'
    )
    allowed_roles = models.JSONField(default=list, verbose_name='Разрешенные роли')
    requires_comment = models.BooleanField(default=False, verbose_name='Требуется комментарий')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'status_transitions'
        verbose_name = 'Переход статуса'
        verbose_name_plural = 'Переходы статусов'
        unique_together = ['from_status', 'to_status']

    def __str__(self):
        return f'{self.from_status.code} -> {self.to_status.code}'


class Defect(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=50, unique=True, verbose_name='Код дефекта')
    object = models.ForeignKey(
        'objects.Object',
        on_delete=models.PROTECT,
        related_name='defects',
        verbose_name='Объект'
    )
    category = models.ForeignKey(
        DefectCategory,
        on_delete=models.PROTECT,
        related_name='defects',
        verbose_name='Категория'
    )
    criticality = models.ForeignKey(
        DefectCriticality,
        on_delete=models.PROTECT,
        related_name='defects',
        verbose_name='Критичность'
    )
    status = models.ForeignKey(
        DefectStatus,
        on_delete=models.PROTECT,
        related_name='defects',
        verbose_name='Статус'
    )
    title = models.CharField(max_length=500, verbose_name='Заголовок')
    description = models.TextField(verbose_name='Описание')
    location = models.CharField(max_length=500, blank=True, verbose_name='Местоположение')
    road_address = models.JSONField(
        default=dict,
        blank=True,
        verbose_name='Дорожная привязка',
        help_text='Структура: road_name, km, picket, direction'
    )

    class ProcessType(models.TextChoices):
        STANDARD = 'STANDARD', 'Стандартный'
        WARRANTY = 'WARRANTY', 'Гарантийный'

    process_type = models.CharField(
        max_length=20,
        choices=ProcessType.choices,
        default=ProcessType.STANDARD,
        verbose_name='Тип процесса',
        db_index=True
    )
    warranty_verified_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Дата проверки гарантии'
    )
    warranty_verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='warranty_verified_defects',
        verbose_name='Проверил гарантию'
    )
    detected_at = models.DateField(verbose_name='Дата обнаружения')
    response_deadline = models.DateField(null=True, blank=True, verbose_name='Срок реакции')
    resolution_deadline = models.DateField(null=True, blank=True, verbose_name='Срок устранения')
    assigned_contractor = models.ForeignKey(
        'objects.Contractor',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_defects',
        verbose_name='Назначенный подрядчик'
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_defects',
        verbose_name='Получатель напоминаний'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='created_defects',
        verbose_name='Создал'
    )
    source_defect = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='copies',
        verbose_name='Источник копирования'
    )
    is_deleted = models.BooleanField(default=False, verbose_name='Удален')
    deleted_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата удаления')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class ClosureInitiator(models.TextChoices):
        CONTRACTOR = 'CONTRACTOR', 'Подрядчик'
        INSPECTOR = 'INSPECTOR', 'Инспектор'

    closure_initiator = models.CharField(
        max_length=20,
        choices=ClosureInitiator.choices,
        null=True,
        blank=True,
        verbose_name='Инициатор закрытия'
    )
    closed_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата закрытия')
    closed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='closed_defects',
        verbose_name='Закрыл'
    )

    # Спор (ветка процесса дефекта; без отдельной сущности «спор»)
    dispute_reason_text = models.TextField(
        blank=True,
        default='',
        verbose_name='Текст причины спора',
    )
    dispute_initiated_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Спор инициирован',
    )
    dispute_initiated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='defect_disputes_initiated',
        verbose_name='Инициатор спора',
    )
    dispute_resolved_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Спор рассмотрен',
    )
    dispute_resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='defect_disputes_resolved',
        verbose_name='Рассмотрел спор',
    )
    dispute_resolution_comment = models.TextField(
        blank=True,
        default='',
        verbose_name='Решение по спору',
    )

    class Meta:
        db_table = 'defects'
        verbose_name = 'Дефект'
        verbose_name_plural = 'Дефекты'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['code']),
            models.Index(fields=['object', 'status']),
            models.Index(fields=['assigned_contractor', 'status']),
            models.Index(fields=['response_deadline']),
            models.Index(fields=['resolution_deadline']),
            models.Index(fields=['created_at']),
            models.Index(fields=['is_deleted', 'status']),
        ]

    def __str__(self):
        return f'{self.code} - {self.title}'

    def soft_delete(self):
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.save(update_fields=['is_deleted', 'deleted_at', 'updated_at'])

    def restore(self):
        self.is_deleted = False
        self.deleted_at = None
        self.save(update_fields=['is_deleted', 'deleted_at', 'updated_at'])

    def is_within_warranty(self) -> bool:
        """Проверка принадлежности дефекта к гарантийному периоду объекта."""
        if not self.object:
            return False
        obj = self.object
        if not obj.warranty_start_date or not obj.warranty_end_date:
            return False
        return obj.warranty_start_date <= self.detected_at <= obj.warranty_end_date

    @property
    def is_warranty_case(self) -> bool:
        """Признак гарантийного случая."""
        return self.process_type == self.ProcessType.WARRANTY


class DefectDisputeReason(models.Model):
    """Справочник причин спора (домен дефекта)."""

    name = models.CharField(max_length=255, verbose_name='Наименование')
    code = models.CharField(max_length=50, unique=True, verbose_name='Код')
    description = models.TextField(blank=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активен')

    class Meta:
        db_table = 'defect_dispute_reasons'
        verbose_name = 'Причина спора (дефект)'
        verbose_name_plural = 'Причины споров (дефект)'
        ordering = ['name']

    def __str__(self):
        return f'{self.code} - {self.name}'


class DefectMedia(models.Model):
    class FileType(models.TextChoices):
        IMAGE = 'IMAGE', 'Изображение'
        VIDEO = 'VIDEO', 'Видео'
        DOCUMENT = 'DOCUMENT', 'Документ'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    defect = models.ForeignKey(
        Defect,
        on_delete=models.CASCADE,
        related_name='media',
        verbose_name='Дефект'
    )
    file = models.FileField(upload_to='defects/media/%Y/%m/', verbose_name='Файл')
    file_type = models.CharField(
        max_length=20,
        choices=FileType.choices,
        verbose_name='Тип файла'
    )
    file_size = models.PositiveIntegerField(default=0, verbose_name='Размер файла')
    thumbnail = models.ImageField(
        upload_to='defects/thumbnails/%Y/%m/',
        null=True,
        blank=True,
        verbose_name='Миниатюра'
    )
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='uploaded_defect_media',
        verbose_name='Загрузил'
    )
    uploaded_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата загрузки')

    class Meta:
        db_table = 'defect_media'
        verbose_name = 'Медиа дефекта'
        verbose_name_plural = 'Медиа дефектов'
        ordering = ['-uploaded_at']

    def __str__(self):
        return f'{self.defect.code} - {self.file_type}'


class DefectGroup(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, verbose_name='Наименование')
    defects = models.ManyToManyField(
        Defect,
        related_name='groups',
        verbose_name='Дефекты'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_defect_groups',
        verbose_name='Создал'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'defect_groups'
        verbose_name = 'Группа дефектов'
        verbose_name_plural = 'Группы дефектов'
        ordering = ['-created_at']

    def __str__(self):
        return self.name


class DefectTemplate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, verbose_name='Наименование')
    category = models.ForeignKey(
        DefectCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='templates',
        verbose_name='Категория'
    )
    criticality = models.ForeignKey(
        DefectCriticality,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='templates',
        verbose_name='Критичность'
    )
    title = models.CharField(max_length=500, verbose_name='Заголовок')
    description = models.TextField(blank=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_defect_templates',
        verbose_name='Создал'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'defect_templates'
        verbose_name = 'Шаблон дефекта'
        verbose_name_plural = 'Шаблоны дефектов'
        ordering = ['name']

    def __str__(self):
        return self.name


class StatusHistory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    defect = models.ForeignKey(
        Defect,
        on_delete=models.CASCADE,
        related_name='status_history',
        verbose_name='Дефект'
    )
    from_status = models.ForeignKey(
        DefectStatus,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='history_from',
        verbose_name='Из статуса'
    )
    to_status = models.ForeignKey(
        DefectStatus,
        on_delete=models.PROTECT,
        related_name='history_to',
        verbose_name='В статус'
    )
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='status_changes',
        verbose_name='Изменил'
    )
    comment = models.TextField(blank=True, verbose_name='Комментарий')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата изменения')

    class Meta:
        db_table = 'status_history'
        verbose_name = 'История статуса'
        verbose_name_plural = 'История статусов'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['defect', '-created_at']),
        ]

    def __str__(self):
        from_code = self.from_status.code if self.from_status else 'None'
        return f'{self.defect.code}: {from_code} -> {self.to_status.code}'


class DefectRoute(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    defect = models.ForeignKey(
        Defect,
        on_delete=models.CASCADE,
        related_name='routes',
        verbose_name='Дефект'
    )
    responsible_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='defect_routes',
        verbose_name='Ответственный'
    )
    assigned_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата назначения')
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='assigned_routes',
        verbose_name='Назначил'
    )

    class Meta:
        db_table = 'defect_routes'
        verbose_name = 'Маршрут дефекта'
        verbose_name_plural = 'Маршруты дефектов'
        ordering = ['-assigned_at']
        indexes = [
            models.Index(fields=['defect', '-assigned_at']),
            models.Index(fields=['responsible_user']),
        ]

    def __str__(self):
        return f'{self.defect.code} -> {self.responsible_user}'
