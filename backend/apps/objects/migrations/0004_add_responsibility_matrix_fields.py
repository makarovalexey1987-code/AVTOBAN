# Добавление полей матрицы ответственности: дорожная зона

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('objects', '0003_alter_object_object_type_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='objectcontractor',
            name='road_zone',
            field=models.CharField(
                blank=True,
                default='',
                help_text='Зона ответственности (пусто = любая зона)',
                max_length=255,
                verbose_name='Дорожная зона'
            ),
        ),
        migrations.AlterUniqueTogether(
            name='objectcontractor',
            unique_together={('object', 'contractor', 'work_type', 'road_zone')},
        ),
    ]
