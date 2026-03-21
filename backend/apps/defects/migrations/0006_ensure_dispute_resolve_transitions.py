# Гарантирует переходы из «В споре» при разрешении спора (resolve_dispute).
# Без них change_status в DefectService.resolve_dispute падает с «переход не разрешён».

from django.db import migrations


def ensure_transitions(apps, schema_editor):
    DefectStatus = apps.get_model('defects', 'DefectStatus')
    StatusTransition = apps.get_model('defects', 'StatusTransition')

    in_dispute = DefectStatus.objects.filter(code='IN_DISPUTE').first()
    rejected = DefectStatus.objects.filter(code='REJECTED').first()
    in_progress = DefectStatus.objects.filter(code='IN_PROGRESS').first()

    pairs = []
    if in_dispute and rejected:
        pairs.append((in_dispute, rejected))
    if in_dispute and in_progress:
        pairs.append((in_dispute, in_progress))

    for from_status, to_status in pairs:
        StatusTransition.objects.update_or_create(
            from_status=from_status,
            to_status=to_status,
            defaults={
                'allowed_roles': ['ADMIN', 'INSPECTOR', 'CONTROLLER'],
                'requires_comment': True,
                'is_active': True,
            },
        )


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('defects', '0005_drop_legacy_dispute_tables'),
    ]

    operations = [
        migrations.RunPython(ensure_transitions, noop_reverse),
    ]
