"""
Удаление операционных данных: дефекты, осмотры, споры и связанные сущности.
Справочники (категории, статусы, типы объектов, пользователи, объекты, шаблоны и т.д.) не затрагиваются.
"""

from django.contrib.contenttypes.models import ContentType
from django.core.management.base import BaseCommand
from django.db import transaction
from django.db.models import Q

from apps.analytics.models import AnalyticsSnapshot
from apps.adminpanel.models import AuditLog
from apps.defects.models import Defect, DefectGroup
from apps.inspections.models import Inspection
from apps.notifications.models import Notification, Reminder
from apps.reports.models import Act


class Command(BaseCommand):
    help = (
        'Удаляет все дефекты и осмотры, напоминания и уведомления, '
        'привязанные к ним; снимки аналитики; акты (reports.Act) по дефектам/осмотрам; '
        'релевантные записи аудита. Справочники (DefectCategory, DefectStatus, '
        'InspectionStatus, объекты, подрядчики и др.) сохраняются.'
    )

    def add_arguments(self, parser):
        parser.add_argument(
            '--yes',
            action='store_true',
            help='Обязательное подтверждение (без этого команда не выполняется)',
        )

    def handle(self, *args, **options):
        if not options['yes']:
            self.stdout.write(
                self.style.WARNING(
                    'Для удаления укажите флаг --yes (операция необратима).'
                )
            )
            return

        ct_defect = ContentType.objects.get_for_model(Defect)
        ct_insp = ContentType.objects.get_for_model(Inspection)

        with transaction.atomic():
            # Уведомления с привязкой к дефекту/осмотру (GFK)
            n1, _ = Notification.objects.filter(related_object_type=ct_defect).delete()
            n2, _ = Notification.objects.filter(related_object_type=ct_insp).delete()
            self.stdout.write(
                self.style.SUCCESS(f'Уведомления (GFK defect/inspection): {n1 + n2}')
            )

            # Акты из модуля отчётов (GFK UUID)
            a1, _ = Act.objects.filter(related_object_type=ct_defect).delete()
            a2, _ = Act.objects.filter(related_object_type=ct_insp).delete()
            self.stdout.write(self.style.SUCCESS(f'Акты (reports.Act): {a1 + a2}'))

            # Аудит по сущностям дефект/осмотр
            al1, _ = AuditLog.objects.filter(entity_type=ct_defect).delete()
            al2, _ = AuditLog.objects.filter(entity_type=ct_insp).delete()
            self.stdout.write(self.style.SUCCESS(f'Записи аудита: {al1 + al2}'))

            rem, _ = Reminder.objects.filter(
                Q(defect_id__isnull=False) | Q(inspection_id__isnull=False)
            ).delete()
            self.stdout.write(self.style.SUCCESS(f'Напоминания: {rem}'))

            # Снимки аналитики (агрегаты по данным, после очистки будут устаревшими)
            snap, _ = AnalyticsSnapshot.objects.all().delete()
            self.stdout.write(self.style.SUCCESS(f'Снимки аналитики: {snap}'))

            # Группы дефектов (операционные связи)
            dg, _ = DefectGroup.objects.all().delete()
            self.stdout.write(self.style.SUCCESS(f'Группы дефектов: {dg}'))

            d_count, _ = Defect.objects.all().delete()
            self.stdout.write(self.style.SUCCESS(f'Дефекты (и каскады): {d_count}'))

            i_count, _ = Inspection.objects.all().delete()
            self.stdout.write(self.style.SUCCESS(f'Осмотры (и каскады): {i_count}'))

        self.stdout.write(self.style.SUCCESS('Готово: операционные данные по дефектам и осмотрам удалены.'))
