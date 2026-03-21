import uuid
from django.db import models
from django.conf import settings
from django.utils import timezone


class InspectionStatus(models.Model):
    class StatusCode(models.TextChoices):
        PLANNED = 'PLANNED', 'Запланирован'
        INVITED = 'INVITED', 'Приглашения отправлены'
        CONFIRMED = 'CONFIRMED', 'Подтвержден'
        IN_PROGRESS = 'IN_PROGRESS', 'В процессе'
        COMPLETED = 'COMPLETED', 'Завершен'
        CANCELLED = 'CANCELLED', 'Отменен'

    name = models.CharField(max_length=100, verbose_name='Наименование')
    code = models.CharField(
        max_length=20,
        unique=True,
        choices=StatusCode.choices,
        verbose_name='Код'
    )
    color = models.CharField(max_length=7, default='#6B7280', verbose_name='Цвет')
    order = models.PositiveIntegerField(default=0, verbose_name='Порядок')
    is_active = models.BooleanField(default=True, verbose_name='Активен')

    class Meta:
        db_table = 'inspection_statuses'
        verbose_name = 'Статус осмотра'
        verbose_name_plural = 'Статусы осмотров'
        ordering = ['order']

    def __str__(self):
        return self.name


class InspectionTypeCatalog(models.Model):
    """Справочник типов осмотра (CRUD из админ-панели приложения)."""

    name = models.CharField(max_length=100, verbose_name='Наименование')
    code = models.CharField(max_length=50, unique=True, verbose_name='Код', db_index=True)
    description = models.TextField(blank=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создан')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлён')

    class Meta:
        db_table = 'inspection_type_catalog'
        verbose_name = 'Тип осмотра (справочник)'
        verbose_name_plural = 'Типы осмотров (справочник)'
        ordering = ['code']

    def __str__(self):
        return f'{self.code} — {self.name}'


class Inspection(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=50, unique=True, verbose_name='Код осмотра')
    object = models.ForeignKey(
        'objects.Object',
        on_delete=models.PROTECT,
        related_name='inspections',
        verbose_name='Объект'
    )
    status = models.ForeignKey(
        InspectionStatus,
        on_delete=models.PROTECT,
        related_name='inspections',
        verbose_name='Статус'
    )
    inspection_type = models.CharField(
        max_length=50,
        default='PLANNED',
        verbose_name='Тип осмотра',
        db_index=True,
        help_text='Код записи из справочника inspection_type_catalog',
    )
    title = models.CharField(max_length=255, verbose_name='Название')
    description = models.TextField(blank=True, verbose_name='Описание')
    planned_date = models.DateField(verbose_name='Планируемая дата')
    planned_time = models.TimeField(null=True, blank=True, verbose_name='Планируемое время')
    actual_start = models.DateTimeField(null=True, blank=True, verbose_name='Фактическое начало')
    actual_end = models.DateTimeField(null=True, blank=True, verbose_name='Фактическое окончание')
    location = models.CharField(max_length=255, blank=True, verbose_name='Место на объекте')
    road_address = models.JSONField(
        default=dict,
        blank=True,
        verbose_name='Дорожная привязка',
        help_text='Структура: road_name, km, picket, direction'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='created_inspections',
        verbose_name='Создал'
    )
    completed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='completed_inspections',
        verbose_name='Завершил'
    )
    result_summary = models.TextField(blank=True, verbose_name='Итоги осмотра')
    is_deleted = models.BooleanField(default=False, db_index=True, verbose_name='Удален')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'inspections'
        verbose_name = 'Осмотр'
        verbose_name_plural = 'Осмотры'
        ordering = ['-planned_date', '-created_at']
        indexes = [
            models.Index(fields=['code']),
            models.Index(fields=['object', 'status']),
            models.Index(fields=['planned_date']),
            models.Index(fields=['is_deleted', 'status']),
        ]

    def __str__(self):
        return f'{self.code} - {self.title}'

    def get_inspection_type_label(self) -> str:
        entry = InspectionTypeCatalog.objects.filter(code=self.inspection_type).only('name').first()
        return entry.name if entry else self.inspection_type

    def soft_delete(self):
        self.is_deleted = True
        self.save(update_fields=['is_deleted', 'updated_at'])

    def restore(self):
        self.is_deleted = False
        self.save(update_fields=['is_deleted', 'updated_at'])

    @staticmethod
    def generate_code():
        today = timezone.now()
        prefix = f"INS-{today.strftime('%Y%m%d')}"
        last_inspection = Inspection.objects.filter(
            code__startswith=prefix
        ).order_by('-code').first()

        if last_inspection:
            try:
                last_number = int(last_inspection.code.split('-')[-1])
                new_number = last_number + 1
            except (ValueError, IndexError):
                new_number = 1
        else:
            new_number = 1

        return f"{prefix}-{new_number:04d}"


class InspectionParticipant(models.Model):
    class Role(models.TextChoices):
        ORGANIZER = 'ORGANIZER', 'Организатор'
        INSPECTOR = 'INSPECTOR', 'Инспектор'
        CONTRACTOR_REP = 'CONTRACTOR_REP', 'Представитель подрядчика'
        OBSERVER = 'OBSERVER', 'Наблюдатель'

    class ConfirmationStatus(models.TextChoices):
        PENDING = 'PENDING', 'Ожидает подтверждения'
        CONFIRMED = 'CONFIRMED', 'Подтверждено'
        DECLINED = 'DECLINED', 'Отклонено'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    inspection = models.ForeignKey(
        Inspection,
        on_delete=models.CASCADE,
        related_name='participants',
        verbose_name='Осмотр'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='inspection_participations',
        verbose_name='Пользователь'
    )
    contractor = models.ForeignKey(
        'objects.Contractor',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='inspection_participations',
        verbose_name='Подрядчик'
    )
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        verbose_name='Роль'
    )
    invited_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата приглашения')
    invitation_deadline = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Срок подтверждения'
    )
    confirmed_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата подтверждения')
    confirmation_status = models.CharField(
        max_length=20,
        choices=ConfirmationStatus.choices,
        default=ConfirmationStatus.PENDING,
        verbose_name='Статус подтверждения'
    )
    attended = models.BooleanField(null=True, blank=True, verbose_name='Присутствовал')
    notes = models.TextField(blank=True, verbose_name='Примечания')

    class Meta:
        db_table = 'inspection_participants'
        verbose_name = 'Участник осмотра'
        verbose_name_plural = 'Участники осмотров'
        indexes = [
            models.Index(fields=['inspection', 'user']),
            models.Index(fields=['inspection', 'contractor']),
            models.Index(fields=['confirmation_status']),
        ]

    def __str__(self):
        participant_name = self.user.get_full_name() if self.user else (
            self.contractor.name if self.contractor else 'Unknown'
        )
        return f'{self.inspection.code} - {participant_name} ({self.get_role_display()})'


class InspectionDefect(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    inspection = models.ForeignKey(
        Inspection,
        on_delete=models.CASCADE,
        related_name='inspection_defects',
        verbose_name='Осмотр'
    )
    defect = models.ForeignKey(
        'defects.Defect',
        on_delete=models.CASCADE,
        related_name='inspection_defects',
        verbose_name='Дефект'
    )
    added_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата добавления')
    status_before = models.ForeignKey(
        'defects.DefectStatus',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='inspection_defects_before',
        verbose_name='Статус до'
    )
    status_after = models.ForeignKey(
        'defects.DefectStatus',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='inspection_defects_after',
        verbose_name='Статус после'
    )
    notes = models.TextField(blank=True, verbose_name='Примечания')

    class Meta:
        db_table = 'inspection_defects'
        verbose_name = 'Дефект осмотра'
        verbose_name_plural = 'Дефекты осмотров'
        unique_together = ['inspection', 'defect']
        indexes = [
            models.Index(fields=['inspection', 'defect']),
        ]

    def __str__(self):
        return f'{self.inspection.code} - {self.defect}'


class InspectionMedia(models.Model):
    class FileType(models.TextChoices):
        IMAGE = 'IMAGE', 'Изображение'
        VIDEO = 'VIDEO', 'Видео'
        DOCUMENT = 'DOCUMENT', 'Документ'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    inspection = models.ForeignKey(
        Inspection,
        on_delete=models.CASCADE,
        related_name='media',
        verbose_name='Осмотр'
    )
    file = models.FileField(upload_to='inspections/media/%Y/%m/', verbose_name='Файл')
    file_type = models.CharField(
        max_length=20,
        choices=FileType.choices,
        verbose_name='Тип файла'
    )
    file_size = models.PositiveIntegerField(default=0, verbose_name='Размер файла')
    thumbnail = models.ImageField(
        upload_to='inspections/thumbnails/%Y/%m/',
        null=True,
        blank=True,
        verbose_name='Миниатюра'
    )
    description = models.TextField(blank=True, verbose_name='Описание')
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='uploaded_inspection_media',
        verbose_name='Загрузил'
    )
    uploaded_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата загрузки')

    class Meta:
        db_table = 'inspection_media'
        verbose_name = 'Медиа осмотра'
        verbose_name_plural = 'Медиа осмотров'
        ordering = ['-uploaded_at']

    def __str__(self):
        return f'{self.inspection.code} - {self.file.name}'


class InspectionAct(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    inspection = models.OneToOneField(
        Inspection,
        on_delete=models.CASCADE,
        related_name='act',
        verbose_name='Осмотр'
    )
    act_number = models.CharField(max_length=50, unique=True, verbose_name='Номер акта')
    act_date = models.DateField(verbose_name='Дата акта')
    file = models.FileField(
        upload_to='inspections/acts/%Y/%m/',
        null=True,
        blank=True,
        verbose_name='Файл акта'
    )
    generated_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата формирования')
    generated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='generated_inspection_acts',
        verbose_name='Сформировал'
    )

    class Meta:
        db_table = 'inspection_acts'
        verbose_name = 'Акт осмотра'
        verbose_name_plural = 'Акты осмотров'

    def __str__(self):
        return f'Акт {self.act_number} - {self.inspection.code}'
