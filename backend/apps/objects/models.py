from django.db import models
from django.conf import settings
from django.utils import timezone


class ObjectType(models.Model):
    name = models.CharField(max_length=255, unique=True, verbose_name='Наименование')
    description = models.TextField(blank=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активен')

    class Meta:
        db_table = 'object_types'
        verbose_name = 'Тип объекта'
        verbose_name_plural = 'Типы объектов'
        ordering = ['name']

    def __str__(self):
        return self.name


class Contractor(models.Model):
    name = models.CharField(max_length=255, verbose_name='Наименование')
    inn = models.CharField(max_length=12, unique=True, verbose_name='ИНН')
    contact_person = models.CharField(max_length=255, blank=True, verbose_name='Контактное лицо')
    contact_email = models.EmailField(blank=True, verbose_name='Email')
    contact_phone = models.CharField(max_length=20, blank=True, verbose_name='Телефон')
    address = models.TextField(blank=True, verbose_name='Адрес')
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        db_table = 'contractors'
        verbose_name = 'Подрядчик'
        verbose_name_plural = 'Подрядчики'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} (ИНН: {self.inn})'


class Object(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'DRAFT', 'Черновик'
        ACTIVE = 'ACTIVE', 'Активный'

    name = models.CharField(max_length=255, blank=True, default='', verbose_name='Наименование')
    code = models.CharField(max_length=50, unique=True, null=True, blank=True, verbose_name='Код объекта')
    object_type = models.ForeignKey(
        ObjectType,
        on_delete=models.PROTECT,
        related_name='type_objects',
        null=True,
        blank=True,
        verbose_name='Тип объекта'
    )
    address = models.TextField(blank=True, default='', verbose_name='Адрес')
    road_address = models.JSONField(
        default=dict,
        blank=True,
        verbose_name='Дорожная привязка',
        help_text='Структура: road_name, km, picket, direction'
    )
    description = models.TextField(blank=True, verbose_name='Описание')
    passport_data = models.JSONField(default=dict, blank=True, verbose_name='Паспортные данные')
    warranty_start_date = models.DateField(null=True, blank=True, verbose_name='Начало гарантийного срока')
    warranty_end_date = models.DateField(null=True, blank=True, verbose_name='Окончание гарантийного срока')
    responsible_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='responsible_objects',
        verbose_name='Ответственный'
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
        verbose_name='Статус',
        db_index=True
    )
    is_active = models.BooleanField(default=True, verbose_name='Активен')
    is_deleted = models.BooleanField(default=False, verbose_name='Удален')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')
    deleted_at = models.DateTimeField(null=True, blank=True, verbose_name='Дата удаления')

    class Meta:
        db_table = 'objects'
        verbose_name = 'Объект'
        verbose_name_plural = 'Объекты'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['code']),
            models.Index(fields=['object_type', 'is_active']),
            models.Index(fields=['responsible_user']),
            models.Index(fields=['warranty_end_date']),
            models.Index(fields=['is_deleted', 'is_active']),
        ]

    def __str__(self):
        return f'{self.code} - {self.name}'

    def soft_delete(self):
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.save(update_fields=['is_deleted', 'deleted_at', 'updated_at'])

    def restore(self):
        self.is_deleted = False
        self.deleted_at = None
        self.save(update_fields=['is_deleted', 'deleted_at', 'updated_at'])


class ObjectContractor(models.Model):
    object = models.ForeignKey(
        Object,
        on_delete=models.CASCADE,
        related_name='object_contractors',
        verbose_name='Объект'
    )
    contractor = models.ForeignKey(
        Contractor,
        on_delete=models.CASCADE,
        related_name='contractor_objects',
        verbose_name='Подрядчик'
    )
    work_type = models.CharField(max_length=255, verbose_name='Тип работ')
    road_zone = models.CharField(
        max_length=255,
        blank=True,
        default='',
        verbose_name='Дорожная зона',
        help_text='Зона ответственности (пусто = любая зона)'
    )
    contract_number = models.CharField(max_length=100, blank=True, verbose_name='Номер договора')
    contract_date = models.DateField(null=True, blank=True, verbose_name='Дата договора')
    warranty_start_date = models.DateField(null=True, blank=True, verbose_name='Начало гарантии')
    warranty_end_date = models.DateField(null=True, blank=True, verbose_name='Окончание гарантии')
    is_active = models.BooleanField(default=True, verbose_name='Активен')

    class Meta:
        db_table = 'object_contractors'
        verbose_name = 'Связь объект-подрядчик'
        verbose_name_plural = 'Связи объект-подрядчик'
        unique_together = ['object', 'contractor', 'work_type', 'road_zone']
        ordering = ['-contract_date']

    def __str__(self):
        return f'{self.object.code} - {self.contractor.name} ({self.work_type})'


class ObjectChangeLog(models.Model):
    class Action(models.TextChoices):
        CREATE = 'CREATE', 'Создание'
        UPDATE = 'UPDATE', 'Обновление'
        ARCHIVE = 'ARCHIVE', 'Архивирование'
        RESTORE = 'RESTORE', 'Восстановление'

    object = models.ForeignKey(
        Object,
        on_delete=models.CASCADE,
        related_name='change_logs',
        verbose_name='Объект'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='object_change_logs',
        verbose_name='Пользователь'
    )
    action = models.CharField(max_length=20, choices=Action.choices, verbose_name='Действие')
    changes = models.JSONField(default=dict, verbose_name='Изменения')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата')

    class Meta:
        db_table = 'object_change_logs'
        verbose_name = 'История изменений объекта'
        verbose_name_plural = 'История изменений объектов'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['object', '-created_at']),
        ]

    def __str__(self):
        return f'{self.object.code} - {self.action} ({self.created_at})'
