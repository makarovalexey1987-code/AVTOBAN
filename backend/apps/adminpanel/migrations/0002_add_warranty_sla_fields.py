# Добавление SLA-полей для гарантийного контура

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('adminpanel', '0001_add_delivery_payment_page_type'),
    ]

    operations = [
        migrations.AddField(
            model_name='deadlineconfig',
            name='warranty_response_days',
            field=models.PositiveIntegerField(
                blank=True,
                help_text='Если задан, используется для дефектов в гарантийном периоде',
                null=True,
                verbose_name='Срок реакции для гарантии (дней)'
            ),
        ),
        migrations.AddField(
            model_name='deadlineconfig',
            name='warranty_resolution_days',
            field=models.PositiveIntegerField(
                blank=True,
                help_text='Если задан, используется для дефектов в гарантийном периоде',
                null=True,
                verbose_name='Срок устранения для гарантии (дней)'
            ),
        ),
    ]
