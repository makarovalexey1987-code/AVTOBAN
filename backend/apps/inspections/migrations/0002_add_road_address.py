# Generated manually for road addressing

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('inspections', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='inspection',
            name='road_address',
            field=models.JSONField(
                blank=True,
                default=dict,
                help_text='Структура: road_name, km, picket, direction',
                verbose_name='Дорожная привязка'
            ),
        ),
    ]
