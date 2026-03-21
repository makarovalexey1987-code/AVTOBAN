# Generated manually for road addressing

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('objects', '0003_alter_object_object_type_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='object',
            name='road_address',
            field=models.JSONField(
                blank=True,
                default=dict,
                help_text='Структура: road_name, km, picket, direction',
                verbose_name='Дорожная привязка'
            ),
        ),
    ]
