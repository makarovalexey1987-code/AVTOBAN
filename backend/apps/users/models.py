from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    email = models.EmailField(
        unique=True,
        verbose_name='Email'
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        verbose_name='Телефон'
    )
    position = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name='Должность'
    )
    organization = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name='Организация'
    )
    is_verified = models.BooleanField(
        default=False,
        verbose_name='Подтвержден'
    )
    contractor = models.ForeignKey(
        'objects.Contractor',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='users',
        verbose_name='Подрядчик'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Дата обновления'
    )

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        verbose_name = 'Пользователь'
        verbose_name_plural = 'Пользователи'
        ordering = ['-created_at']

    def __str__(self):
        return self.email


class Role(models.Model):
    class RoleName(models.TextChoices):
        ADMIN = 'ADMIN', 'Администратор'
        INSPECTOR = 'INSPECTOR', 'Инспектор'
        CONTROLLER = 'CONTROLLER', 'Контролер'
        OBJECT_RESPONSIBLE = 'OBJECT_RESPONSIBLE', 'Ответственный по объекту'
        CONTRACTOR = 'CONTRACTOR', 'Подрядчик'

    name = models.CharField(
        max_length=50,
        unique=True,
        choices=RoleName.choices,
        verbose_name='Название'
    )
    description = models.TextField(
        blank=True,
        null=True,
        verbose_name='Описание'
    )
    permissions = models.JSONField(
        default=list,
        verbose_name='Разрешения'
    )

    class Meta:
        verbose_name = 'Роль'
        verbose_name_plural = 'Роли'

    def __str__(self):
        return self.get_name_display()


class UserRole(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='user_roles',
        verbose_name='Пользователь'
    )
    role = models.ForeignKey(
        Role,
        on_delete=models.CASCADE,
        related_name='user_roles',
        verbose_name='Роль'
    )
    assigned_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата назначения'
    )
    assigned_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_roles',
        verbose_name='Назначил'
    )

    class Meta:
        verbose_name = 'Роль пользователя'
        verbose_name_plural = 'Роли пользователей'
        unique_together = ['user', 'role']

    def __str__(self):
        return f'{self.user.email} - {self.role.name}'


class UserObjectAccess(models.Model):
    class AccessType(models.TextChoices):
        VIEW = 'VIEW', 'Просмотр'
        EDIT = 'EDIT', 'Редактирование'
        MANAGE = 'MANAGE', 'Управление'

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='object_accesses',
        verbose_name='Пользователь'
    )
    object_id = models.PositiveIntegerField(
        verbose_name='ID объекта'
    )
    access_type = models.CharField(
        max_length=20,
        choices=AccessType.choices,
        verbose_name='Тип доступа'
    )
    granted_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата предоставления'
    )
    granted_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='granted_accesses',
        verbose_name='Предоставил'
    )

    class Meta:
        verbose_name = 'Доступ к объекту'
        verbose_name_plural = 'Доступы к объектам'
        unique_together = ['user', 'object_id', 'access_type']

    def __str__(self):
        return f'{self.user.email} - Object {self.object_id} ({self.access_type})'
