# Generated manually for defect-only dispute flow

import django.db.models.deletion
from django.conf import settings
from django.db import connection, migrations, models


def copy_dispute_reasons_if_legacy(apps, schema_editor):
    DefectDisputeReason = apps.get_model('defects', 'DefectDisputeReason')
    if DefectDisputeReason.objects.exists():
        return
    defaults_other = {
        'name': 'Прочее',
        'description': '',
        'is_active': True,
    }
    table_exists = False
    with connection.cursor() as cursor:
        if connection.vendor == 'sqlite':
            cursor.execute(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='dispute_reasons'"
            )
            table_exists = cursor.fetchone() is not None
        else:
            cursor.execute(
                """
                SELECT EXISTS (
                    SELECT FROM information_schema.tables
                    WHERE table_schema = current_schema()
                      AND table_name = 'dispute_reasons'
                );
                """
            )
            table_exists = cursor.fetchone()[0]
    if not table_exists:
        DefectDisputeReason.objects.get_or_create(code='OTHER', defaults=defaults_other)
        return
    with connection.cursor() as cursor:
        cursor.execute(
            'SELECT code, name, description, is_active FROM dispute_reasons'
        )
        rows = cursor.fetchall()
    if not rows:
        DefectDisputeReason.objects.get_or_create(code='OTHER', defaults=defaults_other)
        return
    for code, name, description, is_active in rows:
        DefectDisputeReason.objects.update_or_create(
            code=code,
            defaults={
                'name': name,
                'description': description or '',
                'is_active': is_active,
            },
        )


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('defects', '0003_merge_0002_defects'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='DefectDisputeReason',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=255, verbose_name='Наименование')),
                ('code', models.CharField(max_length=50, unique=True, verbose_name='Код')),
                ('description', models.TextField(blank=True, verbose_name='Описание')),
                ('is_active', models.BooleanField(default=True, verbose_name='Активен')),
            ],
            options={
                'verbose_name': 'Причина спора (дефект)',
                'verbose_name_plural': 'Причины споров (дефект)',
                'db_table': 'defect_dispute_reasons',
                'ordering': ['name'],
            },
        ),
        migrations.AddField(
            model_name='defect',
            name='dispute_initiated_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='Спор инициирован'),
        ),
        migrations.AddField(
            model_name='defect',
            name='dispute_initiated_by',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='defect_disputes_initiated',
                to=settings.AUTH_USER_MODEL,
                verbose_name='Инициатор спора',
            ),
        ),
        migrations.AddField(
            model_name='defect',
            name='dispute_reason_text',
            field=models.TextField(blank=True, default='', verbose_name='Текст причины спора'),
        ),
        migrations.AddField(
            model_name='defect',
            name='dispute_resolution_comment',
            field=models.TextField(blank=True, default='', verbose_name='Решение по спору'),
        ),
        migrations.AddField(
            model_name='defect',
            name='dispute_resolved_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='Спор рассмотрен'),
        ),
        migrations.AddField(
            model_name='defect',
            name='dispute_resolved_by',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='defect_disputes_resolved',
                to=settings.AUTH_USER_MODEL,
                verbose_name='Рассмотрел спор',
            ),
        ),
        migrations.RunPython(copy_dispute_reasons_if_legacy, noop_reverse),
    ]
