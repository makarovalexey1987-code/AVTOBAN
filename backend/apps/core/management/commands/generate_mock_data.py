import random
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from faker import Faker

fake = Faker('ru_RU')

# Сидовый подрядчик из seed_reference_data (ИНН совпадает с seed_contractor_user).
SEED_CONTRACTOR_INN = '770000000001'


class Command(BaseCommand):
    help = "Generate mock data for AVTO_DEF system"

    def add_arguments(self, parser):
        parser.add_argument(
            '--users',
            type=int,
            default=10,
            help='Number of users to create',
        )
        parser.add_argument(
            '--objects',
            type=int,
            default=10,
            help='Number of objects to create',
        )
        parser.add_argument(
            '--defects',
            type=int,
            default=100,
            help='Number of defects to create',
        )
        parser.add_argument(
            '--inspections',
            type=int,
            default=20,
            help='Number of inspections to create',
        )
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing mock data before generating',
        )

    def handle(self, *args, **options):
        num_users = options['users']
        num_objects = options['objects']
        num_defects = options['defects']
        num_inspections = options['inspections']
        clear = options['clear']

        with transaction.atomic():
            if clear:
                self.clear_data()

            self.ensure_reference_data()
            contractors = self.create_contractors(5)
            users = self.create_users(num_users)
            self.create_contractor_user(contractors)
            objects = self.create_objects(num_objects, users, contractors)
            defects = self.create_defects(num_defects, objects, contractors, users)
            inspections = self.create_inspections(num_inspections, objects, users, defects)
            self.create_notifications(users, defects, inspections)

        self.stdout.write(self.style.SUCCESS(
            f"Mock data generated: {num_users} users, {num_objects} objects, "
            f"{num_defects} defects, {num_inspections} inspections"
        ))

    def clear_data(self):
        from apps.notifications.models import Notification, Reminder
        from apps.inspections.models import Inspection, InspectionParticipant, InspectionDefect, InspectionMedia, InspectionAct
        from apps.defects.models import Defect, DefectMedia, StatusHistory, DefectGroup, DefectRoute
        from apps.objects.models import Object, ObjectContractor, ObjectChangeLog, Contractor
        from apps.reports.models import Act, Report
        from django.contrib.auth import get_user_model

        User = get_user_model()

        self.stdout.write("Clearing existing mock data...")

        Notification.objects.all().delete()
        Reminder.objects.all().delete()
        Act.objects.all().delete()
        Report.objects.all().delete()
        DisputeMedia.objects.all().delete()
        DisputeComment.objects.all().delete()
        DisputeHistory.objects.all().delete()
        Dispute.objects.all().delete()
        InspectionAct.objects.all().delete()
        InspectionMedia.objects.all().delete()
        InspectionDefect.objects.all().delete()
        InspectionParticipant.objects.all().delete()
        Inspection.objects.all().delete()
        DefectRoute.objects.all().delete()
        DefectMedia.objects.all().delete()
        StatusHistory.objects.all().delete()
        DefectGroup.objects.all().delete()
        Defect.objects.all().delete()
        ObjectChangeLog.objects.all().delete()
        ObjectContractor.objects.all().delete()
        Object.objects.all().delete()

        User.objects.filter(is_superuser=False, email__contains='@mock.').delete()

        deleted_contractors = Contractor.objects.exclude(inn=SEED_CONTRACTOR_INN).delete()
        if deleted_contractors[0] > 0:
            self.stdout.write(f"  Deleted {deleted_contractors[0]} contractors (kept seed contractor)")

        self.stdout.write("  Mock data cleared")

    def ensure_reference_data(self):
        from django.core.management import call_command
        call_command('seed_reference_data')

    def create_users(self, count):
        from django.contrib.auth import get_user_model
        from apps.users.models import Role, UserRole

        User = get_user_model()
        users = []

        roles = list(Role.objects.all())
        if not roles:
            self.stdout.write(self.style.WARNING("No roles found, skipping user role assignment"))
            return users

        for i in range(count):
            username = f"mock_user_{i}"
            email = f"user{i}@mock.example.com"

            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'first_name': fake.first_name(),
                    'last_name': fake.last_name(),
                    'phone': fake.phone_number(),
                    'position': fake.job(),
                    'organization': fake.company(),
                    'is_active': True,
                    'is_verified': True,
                }
            )

            if created:
                user.set_password('mockpassword123')
                user.save()

                role = random.choice(roles)
                UserRole.objects.get_or_create(user=user, role=role)

            users.append(user)

        self.stdout.write(f"  Created {len(users)} users")
        return users

    def create_contractors(self, count):
        from apps.objects.models import Contractor

        road_company_names = [
            'ООО Дорстрой', 'ООО Мостотрест', 'ООО Дорстройсервис',
            'ООО Автодор', 'ООО Дорожные технологии', 'АО Дорстройиндустрия',
        ]

        contractors = []

        seed_inn = '770000000001'
        for i in range(count):
            while True:
                inn = f"{random.randint(1000000000, 9999999999):012d}"[:12]
                if inn != seed_inn and not Contractor.objects.filter(inn=inn).exists():
                    break

            name = road_company_names[i % len(road_company_names)]
            contractor, created = Contractor.objects.get_or_create(
                inn=inn,
                defaults={
                    'name': name,
                    'contact_person': fake.name(),
                    'contact_email': fake.company_email(),
                    'contact_phone': fake.phone_number(),
                    'address': fake.address(),
                    'is_active': True,
                }
            )
            contractors.append(contractor)

        self.stdout.write(f"  Created {len(contractors)} contractors")
        return contractors

    def _get_seed_contractor(self):
        """Сидовый подрядчик из seed_reference_data (ООО Автодор); не путать с моковыми записями."""
        from apps.objects.models import Contractor

        return Contractor.objects.filter(inn=SEED_CONTRACTOR_INN).first()

    def create_contractor_user(self, contractors):
        """Create a dedicated contractor user for testing the contractor portal."""
        from django.contrib.auth import get_user_model
        from apps.users.models import Role, UserRole

        User = get_user_model()
        seed_contractor = self._get_seed_contractor()
        contractor = seed_contractor if seed_contractor else (contractors[0] if contractors else None)
        if not contractor:
            self.stdout.write(self.style.WARNING("  No contractor for portal user, skipping"))
            return

        contractor_role = Role.objects.filter(name=Role.RoleName.CONTRACTOR).first()
        if not contractor_role:
            self.stdout.write(self.style.WARNING("  CONTRACTOR role not found, skipping contractor user"))
            return

        user, created = User.objects.get_or_create(
            username="contractor",
            defaults={
                "email": "contractor@example.com",
                "first_name": "Подрядчик",
                "last_name": "Тестовый",
                "phone": fake.phone_number(),
                "position": "Представитель подрядчика",
                "organization": contractor.name,
                "contractor": contractor,
                "is_active": True,
                "is_verified": True,
            },
        )
        if created:
            user.set_password("contractor123")
            user.save()
            UserRole.objects.get_or_create(user=user, role=contractor_role)
            self.stdout.write("  Contractor user: contractor@example.com / contractor123")
        else:
            user.contractor = contractor
            user.organization = contractor.name
            user.save()
            UserRole.objects.get_or_create(user=user, role=contractor_role)
            self.stdout.write(
                f"  Contractor user linked to seed contractor: contractor@example.com → {contractor.name}"
            )

    def create_objects(self, count, users, contractors):
        from apps.objects.models import ObjectType, Object, ObjectContractor, ObjectChangeLog

        object_types = list(ObjectType.objects.filter(is_active=True))
        if not object_types:
            self.stdout.write(self.style.WARNING("No object types found"))
            return []

        road_names = ['М-1', 'М-2', 'А-101', 'А-102', 'Р-21', 'Р-22', 'М-4', 'М-11']
        directions = ['Москва', 'Санкт-Петербург', 'Казань', 'Нижний Новгород', 'направление 1', 'направление 2']

        objects = []

        for i in range(count):
            code = f"OBJ-MOCK-{i:05d}"
            road_name = random.choice(road_names)
            km_start = random.randint(10, 200)
            km_end = km_start + random.randint(2, 15)
            picket = random.randint(0, 999)
            direction = random.choice(directions)

            road_address = {
                'road_name': road_name,
                'km': km_start + (km_end - km_start) / 2,
                'picket': picket,
                'direction': direction,
            }

            obj, created = Object.objects.get_or_create(
                code=code,
                defaults={
                    'name': f"Автодорога {road_name}, км {km_start}-{km_end}",
                    'object_type': random.choice(object_types),
                    'address': f"Автодорога {road_name}, км {km_start}-{km_end}, {direction}",
                    'description': fake.paragraph(),
                    'road_address': road_address,
                    'passport_data': {
                        'length_km': round(km_end - km_start, 2),
                        'year_commissioned': random.randint(2018, 2024),
                        'roadway_width': random.choice([7.5, 11.25, 15, 22.5]),
                        'lanes': random.randint(2, 6),
                    },
                    'warranty_start_date': date.today() - timedelta(days=random.randint(30, 365)),
                    'warranty_end_date': date.today() + timedelta(days=random.randint(365, 1825)),
                    'responsible_user': random.choice(users) if users else None,
                    'status': Object.Status.ACTIVE,
                    'is_active': True,
                    'is_deleted': False,
                }
            )

            if created and contractors:
                work_types = [
                    'Дорожное полотно', 'Покрытие', 'Обочины', 'ИССО',
                    'Разметка', 'Земляные работы', 'Водоотвод', 'Ограждения',
                ]
                for contractor in random.sample(contractors, min(len(contractors), random.randint(1, 3))):
                    ObjectContractor.objects.get_or_create(
                        object=obj,
                        contractor=contractor,
                        work_type=random.choice(work_types),
                        defaults={
                            'contract_number': f"CONTRACT-{random.randint(1000, 9999)}",
                            'contract_date': date.today() - timedelta(days=random.randint(30, 365)),
                            'warranty_start_date': date.today() - timedelta(days=random.randint(0, 30)),
                            'warranty_end_date': date.today() + timedelta(days=random.randint(365, 1095)),
                            'is_active': True,
                        }
                    )

                ObjectChangeLog.objects.create(
                    object=obj,
                    user=random.choice(users) if users else None,
                    action=ObjectChangeLog.Action.CREATE,
                    changes={'created': True},
                )

            objects.append(obj)

        self.stdout.write(f"  Created {len(objects)} objects")
        return objects

    def create_defects(self, count, objects, contractors, users):
        from apps.defects.models import (
            DefectCategory,
            DefectCriticality,
            DefectStatus,
            Defect,
            StatusHistory,
        )

        if not objects:
            self.stdout.write(self.style.WARNING("No objects found, skipping defects"))
            return []

        categories = list(DefectCategory.objects.filter(is_active=True))
        criticalities = list(DefectCriticality.objects.filter(is_active=True))
        statuses = list(DefectStatus.objects.filter(is_active=True))

        if not categories or not criticalities or not statuses:
            self.stdout.write(self.style.WARNING("Missing reference data for defects"))
            return []

        initial_status = DefectStatus.objects.filter(is_initial=True).first() or statuses[0]
        defects = []

        defect_titles = [
            "Трещина покрытия",
            "Выбоина",
            "Колейность",
            "Разрушение обочины",
            "Дефект разметки",
            "Заплыв асфальта",
            "Дефект водоотвода",
            "Повреждение ограждения",
            "Шелушение покрытия",
            "Дефект кювета",
            "Трещина в зоне сопряжения",
            "Выкрашивание краевой полосы",
        ]

        locations = [
            "км {km}+{picket}, 2-я полоса",
            "км {km}+{picket}, обочина правая",
            "км {km}+{picket}, обочина левая",
            "км {km}+{picket}, 1-я полоса",
            "км {km}+{picket}, краевая полоса",
        ]

        seed_contractor = self._get_seed_contractor()
        contractor_for_portal = (
            seed_contractor if seed_contractor else (contractors[0] if contractors else None)
        )

        for i in range(count):
            code = f"DEF-{timezone.now().strftime('%Y%m%d')}-{i:05d}"
            obj = random.choice(objects)
            category = random.choice(categories)
            criticality = random.choice(criticalities)
            status = random.choice(statuses)
            creator = random.choice(users) if users else None

            road_addr = obj.road_address or {}
            km = road_addr.get('km', random.randint(50, 150))
            picket = road_addr.get('picket', random.randint(0, 999))
            loc_template = random.choice(locations)
            location = loc_template.format(km=int(km), picket=picket)

            road_address = {
                'road_name': road_addr.get('road_name', 'М-1'),
                'km': km,
                'picket': picket,
                'direction': road_addr.get('direction', ''),
            }

            warranty_start = obj.warranty_start_date or (date.today() - timedelta(days=365))
            warranty_end = obj.warranty_end_date or (date.today() + timedelta(days=365))
            detected_at = date.today() - timedelta(days=random.randint(0, 90))

            is_warranty = warranty_start <= detected_at <= warranty_end and random.random() < 0.35
            process_type = Defect.ProcessType.WARRANTY if is_warranty else Defect.ProcessType.STANDARD

            response_deadline = detected_at + timedelta(days=criticality.response_days)
            resolution_deadline = detected_at + timedelta(days=criticality.resolution_days)

            if contractors and i < count * 0.3:
                assigned = contractor_for_portal
            else:
                assigned = random.choice(contractors) if contractors else None

            defect, created = Defect.objects.get_or_create(
                code=code,
                defaults={
                    'object': obj,
                    'category': category,
                    'criticality': criticality,
                    'status': status,
                    'title': random.choice(defect_titles),
                    'description': fake.paragraph(nb_sentences=5),
                    'location': location,
                    'road_address': road_address,
                    'process_type': process_type,
                    'detected_at': detected_at,
                    'response_deadline': response_deadline,
                    'resolution_deadline': resolution_deadline,
                    'assigned_contractor': assigned,
                    'created_by': creator,
                    'is_deleted': False,
                }
            )

            if created and creator:
                StatusHistory.objects.create(
                    defect=defect,
                    from_status=None,
                    to_status=initial_status,
                    changed_by=creator,
                    comment='Дефект создан',
                )

                if status != initial_status:
                    StatusHistory.objects.create(
                        defect=defect,
                        from_status=initial_status,
                        to_status=status,
                        changed_by=creator,
                        comment='Статус изменен',
                    )

            defects.append(defect)

        self.stdout.write(f"  Created {len(defects)} defects")
        return defects

    def create_inspections(self, count, objects, users, defects):
        from apps.inspections.models import (
            InspectionStatus,
            Inspection,
            InspectionParticipant,
            InspectionDefect,
        )

        if not objects:
            self.stdout.write(self.style.WARNING("No objects found, skipping inspections"))
            return []

        statuses = list(InspectionStatus.objects.filter(is_active=True))
        if not statuses:
            self.stdout.write(self.style.WARNING("No inspection statuses found"))
            return []

        inspections = []

        for i in range(count):
            obj = random.choice(objects)
            status = random.choice(statuses)
            creator = random.choice(users) if users else None
            planned_date = date.today() + timedelta(days=random.randint(-30, 30))

            road_addr = obj.road_address or {}
            km_start = int(road_addr.get('km', 100))
            km_end = km_start + random.randint(2, 10)
            direction = road_addr.get('direction', 'направление 1')
            road_address = {
                'road_name': road_addr.get('road_name', 'М-1'),
                'km': road_addr.get('km', 100),
                'picket': road_addr.get('picket', 0),
                'direction': direction,
            }

            inspection = Inspection.objects.create(
                code=Inspection.generate_code(),
                object=obj,
                status=status,
                title=f"Осмотр объекта {obj.code}",
                description=fake.paragraph(),
                planned_date=planned_date,
                planned_time=fake.time_object(),
                location=f"км {km_start}-{km_end}, {direction}",
                road_address=road_address,
                created_by=creator,
                is_deleted=False,
            )

            if users:
                participants_count = min(len(users), random.randint(1, 4))
                for user in random.sample(users, participants_count):
                    InspectionParticipant.objects.create(
                        inspection=inspection,
                        user=user,
                        role=random.choice([
                            InspectionParticipant.Role.ORGANIZER,
                            InspectionParticipant.Role.INSPECTOR,
                            InspectionParticipant.Role.OBSERVER,
                        ]),
                        confirmation_status=random.choice([
                            InspectionParticipant.ConfirmationStatus.PENDING,
                            InspectionParticipant.ConfirmationStatus.CONFIRMED,
                            InspectionParticipant.ConfirmationStatus.DECLINED,
                        ]),
                    )

            if defects:
                obj_defects = [d for d in defects if d.object == obj]
                if obj_defects:
                    for defect in random.sample(obj_defects, min(len(obj_defects), random.randint(1, 5))):
                        InspectionDefect.objects.get_or_create(
                            inspection=inspection,
                            defect=defect,
                            defaults={
                                'notes': fake.sentence(),
                            }
                        )

            inspections.append(inspection)

        self.stdout.write(f"  Created {len(inspections)} inspections")
        return inspections

    def create_notifications(self, users, defects, inspections):
        from apps.notifications.models import (
            NotificationChannel,
            NotificationType,
            Notification,
        )

        if not users:
            self.stdout.write(self.style.WARNING("No users found, skipping notifications"))
            return

        channels = list(NotificationChannel.objects.filter(is_active=True))
        notification_types = list(NotificationType.objects.filter(is_active=True))

        if not channels or not notification_types:
            self.stdout.write(self.style.WARNING("Missing reference data for notifications"))
            return

        notifications_count = 0

        for user in users:
            for _ in range(random.randint(5, 15)):
                notification_type = random.choice(notification_types)
                channel = random.choice(channels)

                Notification.objects.create(
                    recipient=user,
                    notification_type=notification_type,
                    channel=channel,
                    subject=fake.sentence(),
                    body=fake.paragraph(),
                    is_read=random.choice([True, False]),
                    read_at=timezone.now() if random.choice([True, False]) else None,
                    is_sent=True,
                    sent_at=timezone.now() - timedelta(hours=random.randint(1, 168)),
                    is_legally_significant=random.choice([True, False]),
                )
                notifications_count += 1

        self.stdout.write(f"  Created {notifications_count} notifications")
