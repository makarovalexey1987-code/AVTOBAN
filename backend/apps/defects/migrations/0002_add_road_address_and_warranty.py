# Generated manually for road addressing and warranty case

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('defects', '0001_initial'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.AddField(
            model_name='defect',
            name='road_address',
            field=models.JSONField(
                blank=True,
                default=dict,
                help_text='Структура: road_name, km, picket, direction',
                verbose_name='Дорожная привязка'
            ),
        ),
        migrations.AddField(
            model_name='defect',
            name='process_type',
            field=models.CharField(
                choices=[('STANDARD', 'Стандартный'), ('WARRANTY', 'Гарантийный')],
                db_index=True,
                default='STANDARD',
                max_length=20,
                verbose_name='Тип процесса'
            ),
        ),
        migrations.AddField(
            model_name='defect',
            name='warranty_verified_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='Дата проверки гарантии'),
        ),
        migrations.AddField(
            model_name='defect',
            name='warranty_verified_by',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='warranty_verified_defects',
                to=settings.AUTH_USER_MODEL,
                verbose_name='Проверил гарантию'
            ),
        ),
    ]
