# Generated manually for admin dictionary "inspection-types"

from django.db import migrations, models


def seed_inspection_types(apps, schema_editor):
    InspectionTypeCatalog = apps.get_model('inspections', 'InspectionTypeCatalog')
    for row in [
        {'code': 'PLANNED', 'name': 'Плановый', 'description': ''},
        {'code': 'WARRANTY', 'name': 'Гарантийный', 'description': ''},
        {'code': 'CONTROL', 'name': 'Контрольный', 'description': ''},
    ]:
        InspectionTypeCatalog.objects.get_or_create(
            code=row['code'],
            defaults={
                'name': row['name'],
                'description': row['description'],
                'is_active': True,
            },
        )


class Migration(migrations.Migration):

    dependencies = [
        ('inspections', '0003_add_inspection_type'),
    ]

    operations = [
        migrations.CreateModel(
            name='InspectionTypeCatalog',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=100, verbose_name='Наименование')),
                ('code', models.CharField(db_index=True, max_length=50, unique=True, verbose_name='Код')),
                ('description', models.TextField(blank=True, verbose_name='Описание')),
                ('is_active', models.BooleanField(default=True, verbose_name='Активен')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Создан')),
                ('updated_at', models.DateTimeField(auto_now=True, verbose_name='Обновлён')),
            ],
            options={
                'verbose_name': 'Тип осмотра (справочник)',
                'verbose_name_plural': 'Типы осмотров (справочник)',
                'db_table': 'inspection_type_catalog',
                'ordering': ['code'],
            },
        ),
        migrations.RunPython(seed_inspection_types, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='inspection',
            name='inspection_type',
            field=models.CharField(
                db_index=True,
                default='PLANNED',
                help_text='Код записи из справочника inspection_type_catalog',
                max_length=50,
                verbose_name='Тип осмотра',
            ),
        ),
    ]
