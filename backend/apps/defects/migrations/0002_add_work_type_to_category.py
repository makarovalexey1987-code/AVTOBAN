# Добавление work_type в DefectCategory для матрицы ответственности

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('defects', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='defectcategory',
            name='work_type',
            field=models.CharField(
                blank=True,
                default='',
                help_text='Связь с типом работ ObjectContractor для автопривязки подрядчика',
                max_length=255,
                verbose_name='Тип работ для матрицы ответственности'
            ),
        ),
    ]
