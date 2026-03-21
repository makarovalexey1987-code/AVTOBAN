# Drop legacy apps.disputes tables after migrating reasons to defects.

from django.db import migrations


def drop_legacy_dispute_tables(apps, schema_editor):
    connection = schema_editor.connection
    if connection.vendor == 'sqlite':
        sql = """
            DROP TABLE IF EXISTS dispute_media;
            DROP TABLE IF EXISTS dispute_comments;
            DROP TABLE IF EXISTS dispute_history;
            DROP TABLE IF EXISTS disputes;
            DROP TABLE IF EXISTS dispute_statuses;
            DROP TABLE IF EXISTS dispute_reasons;
        """
    else:
        sql = """
            DROP TABLE IF EXISTS dispute_media CASCADE;
            DROP TABLE IF EXISTS dispute_comments CASCADE;
            DROP TABLE IF EXISTS dispute_history CASCADE;
            DROP TABLE IF EXISTS disputes CASCADE;
            DROP TABLE IF EXISTS dispute_statuses CASCADE;
            DROP TABLE IF EXISTS dispute_reasons CASCADE;
        """
    with connection.cursor() as cursor:
        for statement in sql.strip().split(';'):
            stmt = statement.strip()
            if stmt:
                cursor.execute(stmt)
        try:
            cursor.execute("DELETE FROM django_migrations WHERE app = 'disputes'")
        except Exception:
            pass


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('defects', '0004_defect_dispute_fields_and_reason'),
    ]

    operations = [
        migrations.RunPython(drop_legacy_dispute_tables, noop_reverse),
    ]
