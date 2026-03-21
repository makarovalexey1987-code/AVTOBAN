from django.core.management.base import BaseCommand
from django.db import transaction


class Command(BaseCommand):
    help = "Seed reference data for AVTO_DEF system"

    def add_arguments(self, parser):
        parser.add_argument(
            "--force",
            action="store_true",
            help="Force overwrite existing data",
        )

    def handle(self, *args, **options):
        force = options["force"]
        
        with transaction.atomic():
            self.seed_roles(force)
            self.seed_object_types(force)
            self.seed_defect_categories(force)
            self.seed_defect_criticalities(force)
            self.seed_defect_statuses(force)
            self.seed_inspection_statuses(force)
            self.seed_inspection_types(force)
            self.seed_defect_dispute_reasons(force)
            self.seed_notification_channels(force)
            self.seed_notification_templates(force)
            self.seed_notification_types(force)
            self.seed_contractor_user(force)
            self.seed_e2e_users(force)

        self.stdout.write(self.style.SUCCESS("Reference data seeded successfully"))

    def seed_roles(self, force):
        from apps.users.models import Role
        
        roles = [
            {
                "name": Role.RoleName.ADMIN,
                "description": "Полный доступ к системе, управление пользователями и настройками",
                "permissions": ["*"],
            },
            {
                "name": Role.RoleName.INSPECTOR,
                "description": "Проведение осмотров, создание и управление дефектами",
                "permissions": [
                    "defects.create", "defects.view", "defects.update",
                    "inspections.create", "inspections.view", "inspections.update",
                    "objects.view", "reports.view", "reports.create",
                ],
            },
            {
                "name": Role.RoleName.CONTROLLER,
                "description": "Контроль устранения дефектов, рассмотрение споров",
                "permissions": [
                    "defects.view", "defects.update", "defects.verify",
                    "inspections.view",
                    "objects.view", "reports.view", "reports.create",
                ],
            },
            {
                "name": Role.RoleName.OBJECT_RESPONSIBLE,
                "description": "Управление объектами, назначение подрядчиков",
                "permissions": [
                    "objects.view", "objects.update",
                    "defects.view", "inspections.view",
                    "contractors.assign", "reports.view",
                ],
            },
            {
                "name": Role.RoleName.CONTRACTOR,
                "description": "Просмотр назначенных дефектов, отметка об устранении",
                "permissions": [
                    "defects.view", "defects.fix",
                    "inspections.view",
                ],
            },
        ]
        
        for role_data in roles:
            role, created = Role.objects.update_or_create(
                name=role_data["name"],
                defaults={
                    "description": role_data["description"],
                    "permissions": role_data["permissions"],
                }
            )
            status = "created" if created else "updated"
            self.stdout.write(f"  Role {role.name}: {status}")

    def seed_object_types(self, force):
        from apps.objects.models import ObjectType
        
        object_types = [
            {"name": "Автодорога", "description": "Участок дороги с километровой привязкой"},
            {"name": "Мост / путепровод", "description": "Искусственное сооружение для пересечения препятствий"},
            {"name": "Искусственное сооружение", "description": "Трубы, тоннели, водопропускные сооружения"},
            {"name": "Развязка", "description": "Транспортная развязка"},
            {"name": "Обочина и земляное полотно", "description": "Обочины, краевые полосы, земляное полотно"},
            {"name": "ИССО", "description": "Искусственные сооружения дорожного строительства"},
            {"name": "Дорожная разметка и обустройство", "description": "Разметка, знаки, ограждения"},
            {"name": "Прочее", "description": "Прочие дорожные объекты"},
        ]
        
        for type_data in object_types:
            obj_type, created = ObjectType.objects.update_or_create(
                name=type_data["name"],
                defaults={"description": type_data["description"], "is_active": True}
            )
            status = "created" if created else "updated"
            self.stdout.write(f"  ObjectType {obj_type.name}: {status}")

    def seed_defect_categories(self, force):
        from apps.defects.models import DefectCategory
        
        categories = [
            {"code": "PAVEMENT", "name": "Покрытие", "description": "Трещины, выбоины, колейность, шелушение покрытия"},
            {"code": "SHOULDER", "name": "Обочины и краевые полосы", "description": "Дефекты обочин и краевых полос"},
            {"code": "MARKING", "name": "Разметка", "description": "Дефекты дорожной разметки"},
            {"code": "DRAINAGE", "name": "Водоотвод", "description": "Кюветы, трубы, водоотводные сооружения"},
            {"code": "ISSO", "name": "Искусственные сооружения", "description": "Мосты, трубы, тоннели"},
            {"code": "BARRIER", "name": "Ограждения и знаки", "description": "Ограждения, дорожные знаки"},
            {"code": "EMBANKMENT", "name": "Земляное полотно", "description": "Дефекты земляного полотна"},
            {"code": "LIGHTING", "name": "Освещение", "description": "Дорожное освещение"},
            {"code": "OTHER", "name": "Прочее", "description": "Прочие дефекты дорожных объектов"},
        ]
        
        for cat_data in categories:
            category, created = DefectCategory.objects.update_or_create(
                code=cat_data["code"],
                defaults={
                    "name": cat_data["name"],
                    "description": cat_data["description"],
                    "is_active": True,
                }
            )
            status = "created" if created else "updated"
            self.stdout.write(f"  DefectCategory {category.code}: {status}")

    def seed_defect_criticalities(self, force):
        from apps.defects.models import DefectCriticality
        
        criticalities = [
            {
                "code": "CRITICAL",
                "name": "Критический",
                "level": 1,
                "color": "#DC2626",
                "response_days": 1,
                "resolution_days": 3,
            },
            {
                "code": "HIGH",
                "name": "Высокий",
                "level": 2,
                "color": "#EA580C",
                "response_days": 2,
                "resolution_days": 7,
            },
            {
                "code": "MEDIUM",
                "name": "Средний",
                "level": 3,
                "color": "#CA8A04",
                "response_days": 3,
                "resolution_days": 14,
            },
            {
                "code": "LOW",
                "name": "Низкий",
                "level": 4,
                "color": "#16A34A",
                "response_days": 5,
                "resolution_days": 30,
            },
        ]
        
        for crit_data in criticalities:
            criticality, created = DefectCriticality.objects.update_or_create(
                code=crit_data["code"],
                defaults={
                    "name": crit_data["name"],
                    "level": crit_data["level"],
                    "color": crit_data["color"],
                    "response_days": crit_data["response_days"],
                    "resolution_days": crit_data["resolution_days"],
                    "is_active": True,
                }
            )
            status = "created" if created else "updated"
            self.stdout.write(f"  DefectCriticality {criticality.code}: {status}")

    def seed_defect_statuses(self, force):
        from apps.defects.models import DefectStatus, StatusTransition
        
        statuses = [
            {"code": "NEW", "name": "Новый", "color": "#6B7280", "order": 1, "is_initial": True, "is_final": False},
            {"code": "ASSIGNED", "name": "Назначен", "color": "#3B82F6", "order": 2, "is_initial": False, "is_final": False},
            {"code": "IN_PROGRESS", "name": "В работе", "color": "#8B5CF6", "order": 3, "is_initial": False, "is_final": False},
            {"code": "IN_DISPUTE", "name": "В споре", "color": "#F59E0B", "order": 4, "is_initial": False, "is_final": False},
            {"code": "ON_REVIEW", "name": "На проверке", "color": "#06B6D4", "order": 5, "is_initial": False, "is_final": False},
            {"code": "CLOSED", "name": "Закрыт", "color": "#374151", "order": 6, "is_initial": False, "is_final": True},
            {"code": "REJECTED", "name": "Отклонен", "color": "#DC2626", "order": 7, "is_initial": False, "is_final": True},
        ]
        
        status_objects = {}
        for status_data in statuses:
            status, created = DefectStatus.objects.update_or_create(
                code=status_data["code"],
                defaults={
                    "name": status_data["name"],
                    "color": status_data["color"],
                    "order": status_data["order"],
                    "is_initial": status_data["is_initial"],
                    "is_final": status_data["is_final"],
                    "is_active": True,
                }
            )
            status_objects[status_data["code"]] = status
            s = "created" if created else "updated"
            self.stdout.write(f"  DefectStatus {status.code}: {s}")
        
        transitions = [
            {"from": "NEW", "to": "ASSIGNED", "roles": ["ADMIN", "INSPECTOR", "CONTROLLER"]},
            {"from": "NEW", "to": "REJECTED", "roles": ["ADMIN", "CONTROLLER"], "requires_comment": True},
            {"from": "ASSIGNED", "to": "IN_PROGRESS", "roles": ["ADMIN", "CONTRACTOR"]},
            {"from": "ASSIGNED", "to": "IN_DISPUTE", "roles": ["ADMIN", "CONTRACTOR"], "requires_comment": True},
            {"from": "ASSIGNED", "to": "REJECTED", "roles": ["ADMIN", "CONTROLLER"], "requires_comment": True},
            {"from": "IN_PROGRESS", "to": "ON_REVIEW", "roles": ["ADMIN", "CONTRACTOR"]},
            {"from": "IN_DISPUTE", "to": "IN_PROGRESS", "roles": ["ADMIN", "INSPECTOR", "CONTROLLER"], "requires_comment": True},
            {"from": "IN_DISPUTE", "to": "REJECTED", "roles": ["ADMIN", "INSPECTOR", "CONTROLLER"], "requires_comment": True},
            {"from": "ON_REVIEW", "to": "CLOSED", "roles": ["ADMIN", "INSPECTOR", "CONTROLLER"]},
            {"from": "ON_REVIEW", "to": "IN_PROGRESS", "roles": ["ADMIN", "INSPECTOR", "CONTROLLER"], "requires_comment": True},
        ]
        
        for trans_data in transitions:
            from_status = status_objects.get(trans_data["from"])
            to_status = status_objects.get(trans_data["to"])
            
            if from_status and to_status:
                transition, created = StatusTransition.objects.update_or_create(
                    from_status=from_status,
                    to_status=to_status,
                    defaults={
                        "allowed_roles": trans_data["roles"],
                        "requires_comment": trans_data.get("requires_comment", False),
                        "is_active": True,
                    }
                )
                s = "created" if created else "updated"
                self.stdout.write(f"  StatusTransition {trans_data['from']} -> {trans_data['to']}: {s}")

    def seed_inspection_statuses(self, force):
        from apps.inspections.models import InspectionStatus
        
        statuses = [
            {"code": InspectionStatus.StatusCode.PLANNED, "name": "Запланирован", "color": "#6B7280", "order": 1},
            {"code": InspectionStatus.StatusCode.INVITED, "name": "Приглашения отправлены", "color": "#3B82F6", "order": 2},
            {"code": InspectionStatus.StatusCode.CONFIRMED, "name": "Подтвержден", "color": "#10B981", "order": 3},
            {"code": InspectionStatus.StatusCode.IN_PROGRESS, "name": "В процессе", "color": "#8B5CF6", "order": 4},
            {"code": InspectionStatus.StatusCode.COMPLETED, "name": "Завершен", "color": "#059669", "order": 5},
            {"code": InspectionStatus.StatusCode.CANCELLED, "name": "Отменен", "color": "#DC2626", "order": 6},
        ]
        
        for status_data in statuses:
            status, created = InspectionStatus.objects.update_or_create(
                code=status_data["code"],
                defaults={
                    "name": status_data["name"],
                    "color": status_data["color"],
                    "order": status_data["order"],
                    "is_active": True,
                }
            )
            s = "created" if created else "updated"
            self.stdout.write(f"  InspectionStatus {status.code}: {s}")

    def seed_inspection_types(self, force):
        from apps.inspections.models import InspectionTypeCatalog

        types_data = [
            {"code": "PLANNED", "name": "Плановый", "description": ""},
            {"code": "WARRANTY", "name": "Гарантийный", "description": ""},
            {"code": "CONTROL", "name": "Контрольный", "description": ""},
        ]
        for row in types_data:
            entry, created = InspectionTypeCatalog.objects.update_or_create(
                code=row["code"],
                defaults={
                    "name": row["name"],
                    "description": row["description"],
                    "is_active": True,
                },
            )
            s = "created" if created else "updated"
            self.stdout.write(f"  InspectionTypeCatalog {entry.code}: {s}")

    def seed_defect_dispute_reasons(self, force):
        from apps.defects.models import DefectDisputeReason

        reasons = [
            {"code": "NOT_DEFECT", "name": "Не является дефектом", "description": "Указанная проблема не является дефектом"},
            {"code": "WRONG_CONTRACTOR", "name": "Неверно назначен подрядчик", "description": "Дефект не относится к зоне ответственности подрядчика"},
            {"code": "WRONG_CATEGORY", "name": "Неверная категория", "description": "Дефект неверно классифицирован"},
            {"code": "WRONG_CRITICALITY", "name": "Неверная критичность", "description": "Уровень критичности определен неверно"},
            {"code": "ALREADY_FIXED", "name": "Уже устранен", "description": "Дефект был устранен ранее"},
            {"code": "EXTERNAL_FACTOR", "name": "Внешние факторы", "description": "Дефект вызван внешними факторами, не зависящими от подрядчика"},
            {"code": "WARRANTY_EXPIRED", "name": "Истек гарантийный срок", "description": "Гарантийный срок на данный вид работ истек"},
            {"code": "OTHER", "name": "Другое", "description": "Иная причина оспаривания"},
        ]

        for reason_data in reasons:
            reason, created = DefectDisputeReason.objects.update_or_create(
                code=reason_data["code"],
                defaults={
                    "name": reason_data["name"],
                    "description": reason_data["description"],
                    "is_active": True,
                }
            )
            s = "created" if created else "updated"
            self.stdout.write(f"  DefectDisputeReason {reason.code}: {s}")

    def seed_notification_channels(self, force):
        from apps.notifications.models import NotificationChannel
        
        channels = [
            {"code": NotificationChannel.ChannelCode.EMAIL, "name": "Email"},
            {"code": NotificationChannel.ChannelCode.IN_APP, "name": "В приложении"},
            {"code": NotificationChannel.ChannelCode.SMS, "name": "SMS"},
        ]
        
        for channel_data in channels:
            channel, created = NotificationChannel.objects.update_or_create(
                code=channel_data["code"],
                defaults={"name": channel_data["name"], "is_active": True}
            )
            s = "created" if created else "updated"
            self.stdout.write(f"  NotificationChannel {channel.code}: {s}")

    def seed_notification_templates(self, force):
        from apps.notifications.models import NotificationChannel, NotificationTemplate
        
        email_channel = NotificationChannel.objects.filter(code=NotificationChannel.ChannelCode.EMAIL).first()
        in_app_channel = NotificationChannel.objects.filter(code=NotificationChannel.ChannelCode.IN_APP).first()
        
        if not email_channel or not in_app_channel:
            self.stdout.write(self.style.WARNING("  Notification channels not found, skipping templates"))
            return
        
        templates = [
            {
                "code": "DEFECT_CREATED_EMAIL",
                "name": "Создан новый дефект (Email)",
                "channel": email_channel,
                "subject_template": "Новый дефект: $defect_code",
                "body_template": "Создан новый дефект $defect_code на объекте $object_name.\n\nНазвание: $defect_title\nКритичность: $criticality",
                "is_legally_significant": False,
            },
            {
                "code": "DEFECT_CREATED_INAPP",
                "name": "Создан новый дефект (В приложении)",
                "channel": in_app_channel,
                "subject_template": "Новый дефект: $defect_code",
                "body_template": "Создан новый дефект $defect_code: $defect_title",
                "is_legally_significant": False,
            },
            {
                "code": "DEFECT_STATUS_CHANGED_EMAIL",
                "name": "Изменен статус дефекта (Email)",
                "channel": email_channel,
                "subject_template": "Статус дефекта $defect_code изменен",
                "body_template": "Статус дефекта $defect_code изменен с '$old_status' на '$new_status'.\n\nОбъект: $object_name",
                "is_legally_significant": False,
            },
            {
                "code": "DEFECT_STATUS_CHANGED_INAPP",
                "name": "Изменен статус дефекта (В приложении)",
                "channel": in_app_channel,
                "subject_template": "Статус дефекта изменен",
                "body_template": "Дефект $defect_code: $old_status -> $new_status",
                "is_legally_significant": False,
            },
            {
                "code": "INSPECTION_CREATED_EMAIL",
                "name": "Создан новый осмотр (Email)",
                "channel": email_channel,
                "subject_template": "Приглашение на осмотр: $inspection_code",
                "body_template": "Вы приглашены на осмотр $inspection_code.\n\nОбъект: $object_name\nДата: $planned_date $planned_time\nМесто: $location",
                "is_legally_significant": True,
            },
            {
                "code": "INSPECTION_CREATED_INAPP",
                "name": "Создан новый осмотр (В приложении)",
                "channel": in_app_channel,
                "subject_template": "Приглашение на осмотр",
                "body_template": "Осмотр $inspection_code: $planned_date",
                "is_legally_significant": False,
            },
            {
                "code": "INSPECTION_PARTICIPATION_CONFIRMED_EMAIL",
                "name": "Подтверждено участие в осмотре (Email)",
                "channel": email_channel,
                "subject_template": "Участие подтверждено: $inspection_code",
                "body_template": "Участник $participant_name подтвердил участие в осмотре $inspection_code.\n\nОбъект: $object_name\nДата: $planned_date $planned_time\nМесто: $location\nПодтвердил: $confirmer_name",
                "is_legally_significant": False,
            },
            {
                "code": "INSPECTION_PARTICIPATION_CONFIRMED_INAPP",
                "name": "Подтверждено участие в осмотре (В приложении)",
                "channel": in_app_channel,
                "subject_template": "Участие в осмотре подтверждено",
                "body_template": "$participant_name подтвердил участие в осмотре $inspection_code ($object_name). Подтвердил: $confirmer_name",
                "is_legally_significant": False,
            },
            {
                "code": "DISPUTE_CREATED_EMAIL",
                "name": "Создан новый спор (Email)",
                "channel": email_channel,
                "subject_template": "Новый спор: $dispute_code",
                "body_template": "Создан новый спор $dispute_code по дефекту $defect_code.\n\nПричина: $reason\nИнициатор: $initiated_by",
                "is_legally_significant": True,
            },
            {
                "code": "DISPUTE_CREATED_INAPP",
                "name": "Создан новый спор (В приложении)",
                "channel": in_app_channel,
                "subject_template": "Новый спор",
                "body_template": "Спор $dispute_code по дефекту $defect_code",
                "is_legally_significant": False,
            },
            {
                "code": "DISPUTE_STATUS_CHANGED_EMAIL",
                "name": "Изменен статус спора (Email)",
                "channel": email_channel,
                "subject_template": "Статус спора $dispute_code изменен",
                "body_template": "Статус спора $dispute_code изменен с '$old_status' на '$new_status'.\n\nРешение: $resolution",
                "is_legally_significant": True,
            },
            {
                "code": "DISPUTE_STATUS_CHANGED_INAPP",
                "name": "Изменен статус спора (В приложении)",
                "channel": in_app_channel,
                "subject_template": "Статус спора изменен",
                "body_template": "Спор $dispute_code: $old_status -> $new_status",
                "is_legally_significant": False,
            },
            {
                "code": "DAILY_DIGEST_EMAIL",
                "name": "Ежедневный дайджест (Email)",
                "channel": email_channel,
                "subject_template": "Ежедневный дайджест: $notifications_count уведомлений",
                "body_template": "У вас $notifications_count непрочитанных уведомлений за последние 24 часа.",
                "is_legally_significant": False,
            },
            {
                "code": "WEEKLY_DIGEST_EMAIL",
                "name": "Еженедельный дайджест (Email)",
                "channel": email_channel,
                "subject_template": "Еженедельный дайджест: $notifications_count уведомлений",
                "body_template": "У вас $notifications_count непрочитанных уведомлений за последнюю неделю.",
                "is_legally_significant": False,
            },
            {
                "code": "DEFECT_ASSIGNED_EMAIL",
                "name": "Дефект назначен (Email)",
                "channel": email_channel,
                "subject_template": "Вам назначен дефект: $defect_code",
                "body_template": "Вам назначен дефект $defect_code.\n\nНазначил: $assigned_by",
                "is_legally_significant": False,
            },
            {
                "code": "DEFECT_REASSIGNED_EMAIL",
                "name": "Дефект переназначен (Email)",
                "channel": email_channel,
                "subject_template": "Дефект $defect_code переназначен",
                "body_template": "Дефект $defect_code был переназначен другому исполнителю.\n\nНазначил: $assigned_by",
                "is_legally_significant": False,
            },
        ]
        
        for tmpl_data in templates:
            template, created = NotificationTemplate.objects.update_or_create(
                code=tmpl_data["code"],
                defaults={
                    "name": tmpl_data["name"],
                    "channel": tmpl_data["channel"],
                    "subject_template": tmpl_data["subject_template"],
                    "body_template": tmpl_data["body_template"],
                    "is_legally_significant": tmpl_data["is_legally_significant"],
                    "is_active": True,
                }
            )
            s = "created" if created else "updated"
            self.stdout.write(f"  NotificationTemplate {template.code}: {s}")

    def seed_notification_types(self, force):
        from apps.notifications.models import NotificationType, NotificationTemplate
        
        type_template_mapping = [
            {"code": "DEFECT_CREATED", "name": "Создан дефект", "template_code": "DEFECT_CREATED_INAPP"},
            {"code": "DEFECT_STATUS_CHANGED", "name": "Изменен статус дефекта", "template_code": "DEFECT_STATUS_CHANGED_INAPP"},
            {"code": "INSPECTION_CREATED", "name": "Создан осмотр", "template_code": "INSPECTION_CREATED_INAPP"},
            {
                "code": "INSPECTION_PARTICIPATION_CONFIRMED",
                "name": "Подтверждено участие в осмотре",
                "template_code": "INSPECTION_PARTICIPATION_CONFIRMED_INAPP",
            },
            {"code": "DISPUTE_CREATED", "name": "Создан спор", "template_code": "DISPUTE_CREATED_INAPP"},
            {"code": "DISPUTE_STATUS_CHANGED", "name": "Изменен статус спора", "template_code": "DISPUTE_STATUS_CHANGED_INAPP"},
            {"code": "DAILY_DIGEST", "name": "Ежедневный дайджест", "template_code": "DAILY_DIGEST_EMAIL"},
            {"code": "WEEKLY_DIGEST", "name": "Еженедельный дайджест", "template_code": "WEEKLY_DIGEST_EMAIL"},
            {"code": "DEFECT_ASSIGNED", "name": "Дефект назначен", "template_code": "DEFECT_ASSIGNED_EMAIL"},
            {"code": "DEFECT_REASSIGNED", "name": "Дефект переназначен", "template_code": "DEFECT_REASSIGNED_EMAIL"},
        ]
        
        for type_data in type_template_mapping:
            template = NotificationTemplate.objects.filter(code=type_data["template_code"]).first()
            
            if not template:
                self.stdout.write(self.style.WARNING(f"  Template {type_data['template_code']} not found, skipping type {type_data['code']}"))
                continue
            
            notification_type, created = NotificationType.objects.update_or_create(
                code=type_data["code"],
                defaults={
                    "name": type_data["name"],
                    "template": template,
                    "is_active": True,
                }
            )
            s = "created" if created else "updated"
            self.stdout.write(f"  NotificationType {notification_type.code}: {s}")

    def seed_contractor_user(self, force):
        """Create a contractor and contractor user for testing the contractor portal."""
        from django.contrib.auth import get_user_model
        from apps.users.models import Role, UserRole
        from apps.objects.models import Contractor

        User = get_user_model()
        contractor_role = Role.objects.filter(name=Role.RoleName.CONTRACTOR).first()
        if not contractor_role:
            self.stdout.write(self.style.WARNING("  CONTRACTOR role not found, skipping contractor user"))
            return

        contractor, _ = Contractor.objects.update_or_create(
            inn="770000000001",
            defaults={
                "name": "ООО Автодор",
                "contact_person": "Иванов И.И.",
                "contact_email": "contractor@example.com",
                "contact_phone": "+7 (495) 000-00-00",
                "address": "г. Москва, ул. Тестовая, д. 1",
                "is_active": True,
            },
        )

        user, created = User.objects.get_or_create(
            username="contractor",
            defaults={
                "email": "contractor@example.com",
                "first_name": "Подрядчик",
                "last_name": "Тестовый",
                "contractor": contractor,
                "organization": contractor.name,
                "is_active": True,
                "is_verified": True,
            },
        )
        user.set_password("contractor123")
        user.contractor = contractor
        user.organization = contractor.name
        user.is_active = True
        user.is_verified = True
        user.save()
        UserRole.objects.get_or_create(user=user, role=contractor_role)
        if created:
            self.stdout.write("  Contractor user: contractor@example.com / contractor123")
        else:
            self.stdout.write("  Contractor user: contractor@example.com / contractor123 (password reset)")

    def seed_e2e_users(self, force):
        """Create inspector and admin users for E2E tests."""
        from django.contrib.auth import get_user_model
        from apps.users.models import Role, UserRole

        User = get_user_model()
        inspector_role = Role.objects.filter(name=Role.RoleName.INSPECTOR).first()
        admin_role = Role.objects.filter(name=Role.RoleName.ADMIN).first()
        if not inspector_role or not admin_role:
            self.stdout.write(self.style.WARNING("  INSPECTOR or ADMIN role not found, skipping E2E users"))
            return

        e2e_users = [
            {
                "username": "inspector",
                "email": "inspector@example.com",
                "password": "inspector123",
                "first_name": "Инспектор",
                "last_name": "Тестовый",
                "role": inspector_role,
                "is_staff": False,
            },
            {
                "username": "admin",
                "email": "admin@example.com",
                "password": "admin123",
                "first_name": "Администратор",
                "last_name": "Тестовый",
                "role": admin_role,
                "is_staff": True,
            },
        ]

        for user_data in e2e_users:
            role = user_data.pop("role")
            password = user_data.pop("password")
            user, created = User.objects.get_or_create(
                username=user_data["username"],
                defaults={
                    "email": user_data["email"],
                    "first_name": user_data["first_name"],
                    "last_name": user_data["last_name"],
                    "is_staff": user_data["is_staff"],
                    "is_active": True,
                    "is_verified": True,
                },
            )
            user.is_staff = user_data["is_staff"]
            user.set_password(password)
            user.save()
            UserRole.objects.get_or_create(user=user, role=role)
            if created:
                self.stdout.write(f"  E2E user: {user_data['email']} / {password}")
