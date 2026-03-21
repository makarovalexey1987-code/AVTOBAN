# Initial migration for users app (custom User, Role, UserRole, UserObjectAccess)

import django.contrib.auth.models
import django.utils.timezone
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True
    dependencies = [
        ("auth", "__first__"),
    ]

    operations = [
        migrations.CreateModel(
            name="User",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("password", models.CharField(max_length=128, verbose_name="password")),
                ("last_login", models.DateTimeField(blank=True, null=True, verbose_name="last login")),
                ("is_superuser", models.BooleanField(default=False, verbose_name="superuser status")),
                ("username", models.CharField(max_length=150, verbose_name="username")),
                ("first_name", models.CharField(blank=True, max_length=150, verbose_name="first name")),
                ("last_name", models.CharField(blank=True, max_length=150, verbose_name="last name")),
                ("email", models.EmailField(max_length=254, unique=True, verbose_name="Email")),
                ("is_staff", models.BooleanField(default=False, verbose_name="staff status")),
                ("is_active", models.BooleanField(default=True, verbose_name="active")),
                ("date_joined", models.DateTimeField(default=django.utils.timezone.now, verbose_name="date joined")),
                ("phone", models.CharField(blank=True, max_length=20, null=True, verbose_name="Телефон")),
                ("position", models.CharField(blank=True, max_length=255, null=True, verbose_name="Должность")),
                ("organization", models.CharField(blank=True, max_length=255, null=True, verbose_name="Организация")),
                ("is_verified", models.BooleanField(default=False, verbose_name="Подтвержден")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Дата создания")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Дата обновления")),
                (
                    "groups",
                    models.ManyToManyField(
                        blank=True,
                        help_text="The groups this user belongs to.",
                        related_name="user_set",
                        related_query_name="user",
                        to="auth.group",
                        verbose_name="groups",
                    ),
                ),
                (
                    "user_permissions",
                    models.ManyToManyField(
                        blank=True,
                        help_text="Specific permissions for this user.",
                        related_name="user_set",
                        related_query_name="user",
                        to="auth.permission",
                        verbose_name="user permissions",
                    ),
                ),
            ],
            options={
                "verbose_name": "Пользователь",
                "verbose_name_plural": "Пользователи",
                "ordering": ["-created_at"],
            },
            managers=[
                ("objects", django.contrib.auth.models.UserManager()),
            ],
        ),
        migrations.CreateModel(
            name="Role",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "name",
                    models.CharField(
                        choices=[
                            ("ADMIN", "Администратор"),
                            ("INSPECTOR", "Инспектор"),
                            ("CONTROLLER", "Контролер"),
                            ("OBJECT_RESPONSIBLE", "Ответственный по объекту"),
                            ("CONTRACTOR", "Подрядчик"),
                        ],
                        max_length=50,
                        unique=True,
                        verbose_name="Название",
                    ),
                ),
                ("description", models.TextField(blank=True, null=True, verbose_name="Описание")),
                ("permissions", models.JSONField(default=list, verbose_name="Разрешения")),
            ],
            options={
                "verbose_name": "Роль",
                "verbose_name_plural": "Роли",
            },
        ),
        migrations.CreateModel(
            name="UserRole",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("assigned_at", models.DateTimeField(auto_now_add=True, verbose_name="Дата назначения")),
                (
                    "role",
                    models.ForeignKey(
                        on_delete=models.CASCADE,
                        related_name="user_roles",
                        to="users.role",
                        verbose_name="Роль",
                    ),
                ),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=models.CASCADE,
                        related_name="user_roles",
                        to="users.user",
                        verbose_name="Пользователь",
                    ),
                ),
                (
                    "assigned_by",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=models.SET_NULL,
                        related_name="assigned_roles",
                        to="users.user",
                        verbose_name="Назначил",
                    ),
                ),
            ],
            options={
                "verbose_name": "Роль пользователя",
                "verbose_name_plural": "Роли пользователей",
                "unique_together": {("user", "role")},
            },
        ),
        migrations.CreateModel(
            name="UserObjectAccess",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("object_id", models.PositiveIntegerField(verbose_name="ID объекта")),
                (
                    "access_type",
                    models.CharField(
                        choices=[
                            ("VIEW", "Просмотр"),
                            ("EDIT", "Редактирование"),
                            ("MANAGE", "Управление"),
                        ],
                        max_length=20,
                        verbose_name="Тип доступа",
                    ),
                ),
                ("granted_at", models.DateTimeField(auto_now_add=True, verbose_name="Дата предоставления")),
                (
                    "granted_by",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=models.SET_NULL,
                        related_name="granted_accesses",
                        to="users.user",
                        verbose_name="Предоставил",
                    ),
                ),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=models.CASCADE,
                        related_name="object_accesses",
                        to="users.user",
                        verbose_name="Пользователь",
                    ),
                ),
            ],
            options={
                "verbose_name": "Доступ к объекту",
                "verbose_name_plural": "Доступы к объектам",
                "unique_together": {("user", "object_id", "access_type")},
            },
        ),
    ]
