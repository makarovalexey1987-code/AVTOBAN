import uuid
from django.db import models
from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from django.utils import timezone


class ReportType(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, verbose_name='Наименование')
    code = models.CharField(max_length=50, unique=True, verbose_name='Код')
    description = models.TextField(blank=True, verbose_name='Описание')
    available_formats = models.JSONField(
        default=list,
        verbose_name='Доступные форматы'
    )
    default_format = models.CharField(
        max_length=10,
        default='xlsx',
        verbose_name='Формат по умолчанию'
    )
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'report_types'
        verbose_name = 'Тип отчета'
        verbose_name_plural = 'Типы отчетов'
        ordering = ['name']

    def __str__(self):
        return f'{self.code} - {self.name}'


class ReportTemplate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    report_type = models.ForeignKey(
        ReportType,
        on_delete=models.CASCADE,
        related_name='templates',
        verbose_name='Тип отчета'
    )
    name = models.CharField(max_length=255, verbose_name='Наименование')
    version = models.CharField(max_length=20, default='1.0', verbose_name='Версия')
    template_file = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Путь к шаблону'
    )
    config = models.JSONField(
        default=dict,
        verbose_name='Конфигурация'
    )
    is_default = models.BooleanField(default=False, verbose_name='По умолчанию')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'report_templates'
        verbose_name = 'Шаблон отчета'
        verbose_name_plural = 'Шаблоны отчетов'
        ordering = ['report_type', 'name']
        indexes = [
            models.Index(fields=['report_type', 'is_default']),
        ]

    def __str__(self):
        return f'{self.name} v{self.version}'

    def save(self, *args, **kwargs):
        if self.is_default:
            ReportTemplate.objects.filter(
                report_type=self.report_type,
                is_default=True
            ).exclude(pk=self.pk).update(is_default=False)
        super().save(*args, **kwargs)


class Report(models.Model):
    class Format(models.TextChoices):
        XLSX = 'XLSX', 'Excel'
        PDF = 'PDF', 'PDF'
        CSV = 'CSV', 'CSV'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Ожидает'
        GENERATING = 'GENERATING', 'Генерируется'
        COMPLETED = 'COMPLETED', 'Завершен'
        FAILED = 'FAILED', 'Ошибка'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=50, unique=True, verbose_name='Код отчета')
    report_type = models.ForeignKey(
        ReportType,
        on_delete=models.PROTECT,
        related_name='reports',
        verbose_name='Тип отчета'
    )
    template = models.ForeignKey(
        ReportTemplate,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reports',
        verbose_name='Шаблон'
    )
    format = models.CharField(
        max_length=10,
        choices=Format.choices,
        verbose_name='Формат'
    )
    parameters = models.JSONField(
        default=dict,
        verbose_name='Параметры'
    )
    file = models.FileField(
        upload_to='reports/%Y/%m/',
        null=True,
        blank=True,
        verbose_name='Файл'
    )
    file_size = models.PositiveIntegerField(default=0, verbose_name='Размер файла')
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        verbose_name='Статус'
    )
    error_message = models.TextField(blank=True, verbose_name='Сообщение об ошибке')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='created_reports',
        verbose_name='Создал'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата завершения')
    expires_at = models.DateTimeField(null=True, blank=True, verbose_name='Срок хранения')

    class Meta:
        db_table = 'reports'
        verbose_name = 'Отчет'
        verbose_name_plural = 'Отчеты'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['code']),
            models.Index(fields=['report_type', 'status']),
            models.Index(fields=['created_by', '-created_at']),
            models.Index(fields=['status', 'expires_at']),
        ]

    def __str__(self):
        return f'{self.code} - {self.report_type.name}'

    @staticmethod
    def generate_code():
        today = timezone.now()
        prefix = f"RPT-{today.strftime('%Y%m%d')}"
        last_report = Report.objects.filter(
            code__startswith=prefix
        ).order_by('-code').first()

        if last_report:
            try:
                last_number = int(last_report.code.split('-')[-1])
                new_number = last_number + 1
            except (ValueError, IndexError):
                new_number = 1
        else:
            new_number = 1

        return f"{prefix}-{new_number:04d}"


class ActType(models.Model):
    class Code(models.TextChoices):
        INSPECTION_ACT = 'INSPECTION_ACT', 'Акт осмотра'
        RESOLUTION_ACT = 'RESOLUTION_ACT', 'Акт устранения'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, verbose_name='Наименование')
    code = models.CharField(
        max_length=50,
        unique=True,
        choices=Code.choices,
        verbose_name='Код'
    )
    template_file = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Путь к шаблону'
    )
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'act_types'
        verbose_name = 'Тип акта'
        verbose_name_plural = 'Типы актов'
        ordering = ['name']

    def __str__(self):
        return f'{self.code} - {self.name}'


class Act(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    act_type = models.ForeignKey(
        ActType,
        on_delete=models.PROTECT,
        related_name='acts',
        verbose_name='Тип акта'
    )
    act_number = models.CharField(max_length=50, verbose_name='Номер акта')
    act_date = models.DateField(verbose_name='Дата акта')
    related_object_type = models.ForeignKey(
        ContentType,
        on_delete=models.CASCADE,
        verbose_name='Тип связанного объекта'
    )
    related_object_id = models.UUIDField(verbose_name='ID связанного объекта')
    related_object = GenericForeignKey('related_object_type', 'related_object_id')
    file = models.FileField(
        upload_to='acts/%Y/%m/',
        null=True,
        blank=True,
        verbose_name='Файл'
    )
    file_size = models.PositiveIntegerField(default=0, verbose_name='Размер файла')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='created_acts',
        verbose_name='Создал'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')

    class Meta:
        db_table = 'acts'
        verbose_name = 'Акт'
        verbose_name_plural = 'Акты'
        ordering = ['-act_date', '-created_at']
        indexes = [
            models.Index(fields=['act_type', 'act_number']),
            models.Index(fields=['act_date']),
            models.Index(fields=['related_object_type', 'related_object_id']),
            models.Index(fields=['created_by', '-created_at']),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['act_type', 'act_number'],
                name='unique_act_number_per_type'
            ),
        ]

    def __str__(self):
        return f'{self.act_type.name} {self.act_number}'

    @staticmethod
    def generate_act_number(act_type):
        current_year = timezone.now().year
        prefix = f"{act_type.code[:3].upper()}-{current_year}"

        last_act = Act.objects.filter(
            act_type=act_type,
            act_number__startswith=prefix
        ).order_by('-act_number').first()

        if last_act:
            try:
                last_number = int(last_act.act_number.split('-')[-1])
                new_number = last_number + 1
            except (ValueError, IndexError):
                new_number = 1
        else:
            new_number = 1

        return f"{prefix}-{new_number:04d}"
