from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('inspections', '0002_add_road_address'),
    ]

    operations = [
        migrations.AddField(
            model_name='inspection',
            name='inspection_type',
            field=models.CharField(
                choices=[
                    ('PLANNED', 'Плановый'),
                    ('WARRANTY', 'Гарантийный'),
                    ('CONTROL', 'Контрольный'),
                ],
                db_index=True,
                default='PLANNED',
                max_length=20,
                verbose_name='Тип осмотра',
            ),
        ),
    ]
