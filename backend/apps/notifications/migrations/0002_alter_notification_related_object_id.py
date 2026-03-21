# GenericForeignKey: related_object_id must store UUID PKs (e.g. Defect), not only integers.

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('notifications', '0001_initial'),
    ]

    operations = [
        migrations.AlterField(
            model_name='notification',
            name='related_object_id',
            field=models.CharField(
                blank=True,
                max_length=255,
                null=True,
                verbose_name='ID связанного объекта',
            ),
        ),
    ]
