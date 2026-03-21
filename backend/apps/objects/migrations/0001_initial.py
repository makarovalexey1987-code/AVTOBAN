# Initial migration: create object_types, contractors, objects, object_contractors, object_change_logs

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True
    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="ObjectType",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=255, unique=True, verbose_name="Наименование")),
                ("description", models.TextField(blank=True, verbose_name="Описание")),
                ("is_active", models.BooleanField(default=True, verbose_name="Активен")),
            ],
            options={
                "db_table": "object_types",
                "verbose_name": "Тип объекта",
                "verbose_name_plural": "Типы объектов",
                "ordering": ["name"],
            },
        ),
        migrations.CreateModel(
            name="Contractor",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=255, verbose_name="Наименование")),
                ("inn", models.CharField(max_length=12, unique=True, verbose_name="ИНН")),
                ("contact_person", models.CharField(blank=True, max_length=255, verbose_name="Контактное лицо")),
                ("contact_email", models.EmailField(blank=True, max_length=254, verbose_name="Email")),
                ("contact_phone", models.CharField(blank=True, max_length=20, verbose_name="Телефон")),
                ("address", models.TextField(blank=True, verbose_name="Адрес")),
                ("is_active", models.BooleanField(default=True, verbose_name="Активен")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Дата создания")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Дата обновления")),
            ],
            options={
                "db_table": "contractors",
                "verbose_name": "Подрядчик",
                "verbose_name_plural": "Подрядчики",
                "ordering": ["name"],
            },
        ),
        migrations.CreateModel(
            name="Object",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(blank=True, default="", max_length=255, verbose_name="Наименование")),
                ("code", models.CharField(blank=True, max_length=50, null=True, unique=True, verbose_name="Код объекта")),
                ("address", models.TextField(blank=True, default="", verbose_name="Адрес")),
                ("description", models.TextField(blank=True, verbose_name="Описание")),
                ("passport_data", models.JSONField(blank=True, default=dict, verbose_name="Паспортные данные")),
                ("warranty_start_date", models.DateField(blank=True, null=True, verbose_name="Начало гарантийного срока")),
                ("warranty_end_date", models.DateField(blank=True, null=True, verbose_name="Окончание гарантийного срока")),
                ("is_active", models.BooleanField(default=True, verbose_name="Активен")),
                ("is_deleted", models.BooleanField(default=False, verbose_name="Удален")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Дата создания")),
                ("updated_at", models.DateTimeField(auto_now=True, verbose_name="Дата обновления")),
                ("deleted_at", models.DateTimeField(blank=True, null=True, verbose_name="Дата удаления")),
                (
                    "object_type",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="type_objects",
                        to="objects.objecttype",
                        verbose_name="Тип объекта",
                    ),
                ),
                (
                    "responsible_user",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="responsible_objects",
                        to=settings.AUTH_USER_MODEL,
                        verbose_name="Ответственный",
                    ),
                ),
            ],
            options={
                "db_table": "objects",
                "verbose_name": "Объект",
                "verbose_name_plural": "Объекты",
                "ordering": ["-created_at"],
            },
        ),
        migrations.CreateModel(
            name="ObjectContractor",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("work_type", models.CharField(max_length=255, verbose_name="Тип работ")),
                ("contract_number", models.CharField(blank=True, max_length=100, verbose_name="Номер договора")),
                ("contract_date", models.DateField(blank=True, null=True, verbose_name="Дата договора")),
                ("warranty_start_date", models.DateField(blank=True, null=True, verbose_name="Начало гарантии")),
                ("warranty_end_date", models.DateField(blank=True, null=True, verbose_name="Окончание гарантии")),
                ("is_active", models.BooleanField(default=True, verbose_name="Активен")),
                (
                    "contractor",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="contractor_objects",
                        to="objects.contractor",
                        verbose_name="Подрядчик",
                    ),
                ),
                (
                    "object",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="object_contractors",
                        to="objects.object",
                        verbose_name="Объект",
                    ),
                ),
            ],
            options={
                "db_table": "object_contractors",
                "verbose_name": "Связь объект-подрядчик",
                "verbose_name_plural": "Связи объект-подрядчик",
                "unique_together": {("object", "contractor", "work_type")},
                "ordering": ["-contract_date"],
            },
        ),
        migrations.CreateModel(
            name="ObjectChangeLog",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "action",
                    models.CharField(
                        choices=[
                            ("CREATE", "Создание"),
                            ("UPDATE", "Обновление"),
                            ("ARCHIVE", "Архивирование"),
                            ("RESTORE", "Восстановление"),
                        ],
                        max_length=20,
                        verbose_name="Действие",
                    ),
                ),
                ("changes", models.JSONField(default=dict, verbose_name="Изменения")),
                ("created_at", models.DateTimeField(auto_now_add=True, verbose_name="Дата")),
                (
                    "object",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="change_logs",
                        to="objects.object",
                        verbose_name="Объект",
                    ),
                ),
                (
                    "user",
                    models.ForeignKey(
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="object_change_logs",
                        to=settings.AUTH_USER_MODEL,
                        verbose_name="Пользователь",
                    ),
                ),
            ],
            options={
                "db_table": "object_change_logs",
                "verbose_name": "История изменений объекта",
                "verbose_name_plural": "История изменений объектов",
                "ordering": ["-created_at"],
            },
        ),
    ]
