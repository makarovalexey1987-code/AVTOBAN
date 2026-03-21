# Generated for US-01: object draft status and draft-friendly fields
# Depends on 0001_initial.

from django.db import migrations, models
import django.db.models.deletion


def set_existing_objects_active(apps, schema_editor):
    Object = apps.get_model('objects', 'Object')
    Object.objects.all().update(status='ACTIVE')


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('objects', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='object',
            name='status',
            field=models.CharField(
                choices=[('DRAFT', 'Черновик'), ('ACTIVE', 'Активный')],
                db_index=True,
                default='DRAFT',
                max_length=20,
                verbose_name='Статус',
            ),
        ),
        migrations.RunPython(set_existing_objects_active, noop_reverse),
        migrations.AlterField(
            model_name='object',
            name='name',
            field=models.CharField(blank=True, default='', max_length=255, verbose_name='Наименование'),
        ),
        migrations.AlterField(
            model_name='object',
            name='code',
            field=models.CharField(blank=True, max_length=50, null=True, unique=True, verbose_name='Код объекта'),
        ),
        migrations.AlterField(
            model_name='object',
            name='object_type',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name='objects',
                to='objects.objecttype',
                verbose_name='Тип объекта',
            ),
        ),
        migrations.AlterField(
            model_name='object',
            name='address',
            field=models.TextField(blank=True, default='', verbose_name='Адрес'),
        ),
    ]
