# Удаление лишних статусов дефектов (FIXED, VERIFIED и прочие вне канонического набора).
# Канон: NEW, ASSIGNED, IN_PROGRESS, IN_DISPUTE, ON_REVIEW, CLOSED, REJECTED — как в seed_reference_data / setup_defect_statuses.

from django.db import migrations


ALLOWED_CODES = frozenset(
    {'NEW', 'ASSIGNED', 'IN_PROGRESS', 'IN_DISPUTE', 'ON_REVIEW', 'CLOSED', 'REJECTED'}
)

# Куда перенести данные перед удалением строки статуса
LEGACY_TO_CANONICAL = {
    'FIXED': 'ON_REVIEW',
    'VERIFIED': 'CLOSED',
}


def _reassign_status(apps, old_id, new_id):
    Defect = apps.get_model('defects', 'Defect')
    StatusHistory = apps.get_model('defects', 'StatusHistory')
    StatusTransition = apps.get_model('defects', 'StatusTransition')
    InspectionDefect = apps.get_model('inspections', 'InspectionDefect')

    Defect.objects.filter(status_id=old_id).update(status_id=new_id)
    StatusHistory.objects.filter(to_status_id=old_id).update(to_status_id=new_id)
    StatusHistory.objects.filter(from_status_id=old_id).update(from_status_id=new_id)
    InspectionDefect.objects.filter(status_before_id=old_id).update(status_before_id=new_id)
    InspectionDefect.objects.filter(status_after_id=old_id).update(status_after_id=new_id)
    StatusTransition.objects.filter(from_status_id=old_id).delete()
    StatusTransition.objects.filter(to_status_id=old_id).delete()


def forwards(apps, schema_editor):
    DefectStatus = apps.get_model('defects', 'DefectStatus')

    for old_code, new_code in LEGACY_TO_CANONICAL.items():
        old = DefectStatus.objects.filter(code=old_code).first()
        new = DefectStatus.objects.filter(code=new_code).first()
        if old and new and old.id != new.id:
            _reassign_status(apps, old.id, new.id)
            DefectStatus.objects.filter(id=old.id).delete()

    new_fallback = DefectStatus.objects.filter(code='NEW').first()
    if not new_fallback:
        return

    for row in list(DefectStatus.objects.exclude(code__in=ALLOWED_CODES)):
        if row.id == new_fallback.id:
            continue
        _reassign_status(apps, row.id, new_fallback.id)
        DefectStatus.objects.filter(id=row.id).delete()


def backwards(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('defects', '0006_ensure_dispute_resolve_transitions'),
        ('inspections', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
