from django.core.management.base import BaseCommand
from django.db import transaction

from apps.defects.models import DefectStatus, StatusTransition, DefectCriticality, DefectCategory


class Command(BaseCommand):
    help = 'Setup initial defect statuses, transitions, criticalities and categories'

    @transaction.atomic
    def handle(self, *args, **options):
        self.setup_statuses()
        self.setup_transitions()
        self.setup_criticalities()
        self.setup_categories()
        self.stdout.write(self.style.SUCCESS('Initial data created successfully'))

    def setup_statuses(self):
        statuses_data = [
            {
                'code': 'NEW',
                'name': 'Новый',
                'color': '#9E9E9E',
                'order': 10,
                'is_initial': True,
                'is_final': False,
            },
            {
                'code': 'ASSIGNED',
                'name': 'Назначен',
                'color': '#2196F3',
                'order': 20,
                'is_initial': False,
                'is_final': False,
            },
            {
                'code': 'IN_PROGRESS',
                'name': 'В работе',
                'color': '#4CAF50',
                'order': 30,
                'is_initial': False,
                'is_final': False,
            },
            {
                'code': 'IN_DISPUTE',
                'name': 'В споре',
                'color': '#F44336',
                'order': 40,
                'is_initial': False,
                'is_final': False,
            },
            {
                'code': 'ON_REVIEW',
                'name': 'На проверке',
                'color': '#9C27B0',
                'order': 50,
                'is_initial': False,
                'is_final': False,
            },
            {
                'code': 'CLOSED',
                'name': 'Закрыт',
                'color': '#607D8B',
                'order': 60,
                'is_initial': False,
                'is_final': True,
            },
            {
                'code': 'REJECTED',
                'name': 'Отклонен',
                'color': '#DC2626',
                'order': 70,
                'is_initial': False,
                'is_final': True,
            },
        ]

        for status_data in statuses_data:
            DefectStatus.objects.update_or_create(
                code=status_data['code'],
                defaults=status_data
            )
            self.stdout.write(f'Status {status_data["code"]} created/updated')

    def setup_transitions(self):
        transitions_data = [
            ('NEW', 'ASSIGNED', ['ADMIN', 'INSPECTOR', 'CONTROLLER'], False),
            ('NEW', 'REJECTED', ['ADMIN', 'CONTROLLER'], True),
            ('ASSIGNED', 'IN_PROGRESS', ['CONTRACTOR'], False),
            ('ASSIGNED', 'IN_DISPUTE', ['CONTRACTOR'], True),
            ('ASSIGNED', 'REJECTED', ['ADMIN', 'CONTROLLER'], True),
            ('IN_PROGRESS', 'ON_REVIEW', ['CONTRACTOR'], False),
            ('IN_DISPUTE', 'IN_PROGRESS', ['ADMIN', 'INSPECTOR', 'CONTROLLER'], True),
            ('IN_DISPUTE', 'REJECTED', ['ADMIN', 'INSPECTOR', 'CONTROLLER'], True),
            ('ON_REVIEW', 'CLOSED', ['ADMIN', 'INSPECTOR', 'CONTROLLER'], False),
            ('ON_REVIEW', 'IN_PROGRESS', ['ADMIN', 'INSPECTOR', 'CONTROLLER'], True),
        ]

        for from_code, to_code, roles, requires_comment in transitions_data:
            from_status = DefectStatus.objects.filter(code=from_code).first()
            to_status = DefectStatus.objects.filter(code=to_code).first()

            if from_status and to_status:
                StatusTransition.objects.update_or_create(
                    from_status=from_status,
                    to_status=to_status,
                    defaults={
                        'allowed_roles': roles,
                        'requires_comment': requires_comment,
                        'is_active': True,
                    }
                )
                self.stdout.write(f'Transition {from_code} -> {to_code} created/updated')

    def setup_criticalities(self):
        criticalities_data = [
            {
                'code': 'CRITICAL',
                'name': 'Критический',
                'level': 1,
                'color': '#D32F2F',
                'response_days': 1,
                'resolution_days': 3,
            },
            {
                'code': 'HIGH',
                'name': 'Высокий',
                'level': 2,
                'color': '#F57C00',
                'response_days': 3,
                'resolution_days': 7,
            },
            {
                'code': 'MEDIUM',
                'name': 'Средний',
                'level': 3,
                'color': '#FBC02D',
                'response_days': 5,
                'resolution_days': 14,
            },
            {
                'code': 'LOW',
                'name': 'Низкий',
                'level': 4,
                'color': '#388E3C',
                'response_days': 7,
                'resolution_days': 30,
            },
        ]

        for criticality_data in criticalities_data:
            DefectCriticality.objects.update_or_create(
                code=criticality_data['code'],
                defaults=criticality_data
            )
            self.stdout.write(f'Criticality {criticality_data["code"]} created/updated')

    def setup_categories(self):
        categories_data = [
            {
                'code': 'STRUCT',
                'name': 'Конструктивные дефекты',
                'description': 'Дефекты несущих и ограждающих конструкций',
                'children': [
                    {'code': 'STRUCT_FOUND', 'name': 'Фундамент', 'description': ''},
                    {'code': 'STRUCT_WALL', 'name': 'Стены', 'description': ''},
                    {'code': 'STRUCT_ROOF', 'name': 'Кровля', 'description': ''},
                    {'code': 'STRUCT_FLOOR', 'name': 'Перекрытия', 'description': ''},
                ]
            },
            {
                'code': 'FINISH',
                'name': 'Отделочные работы',
                'description': 'Дефекты отделки помещений',
                'children': [
                    {'code': 'FINISH_WALL', 'name': 'Отделка стен', 'description': ''},
                    {'code': 'FINISH_FLOOR', 'name': 'Напольные покрытия', 'description': ''},
                    {'code': 'FINISH_CEIL', 'name': 'Потолки', 'description': ''},
                ]
            },
            {
                'code': 'ENG',
                'name': 'Инженерные системы',
                'description': 'Дефекты инженерных коммуникаций',
                'children': [
                    {'code': 'ENG_HEAT', 'name': 'Отопление', 'description': ''},
                    {'code': 'ENG_WATER', 'name': 'Водоснабжение', 'description': ''},
                    {'code': 'ENG_SEWER', 'name': 'Канализация', 'description': ''},
                    {'code': 'ENG_ELEC', 'name': 'Электроснабжение', 'description': ''},
                    {'code': 'ENG_VENT', 'name': 'Вентиляция', 'description': ''},
                ]
            },
            {
                'code': 'EXT',
                'name': 'Благоустройство',
                'description': 'Дефекты благоустройства территории',
                'children': [
                    {'code': 'EXT_ROAD', 'name': 'Дороги и тротуары', 'description': ''},
                    {'code': 'EXT_GREEN', 'name': 'Озеленение', 'description': ''},
                    {'code': 'EXT_LIGHT', 'name': 'Освещение', 'description': ''},
                ]
            },
        ]

        for category_data in categories_data:
            children = category_data.pop('children', [])
            parent, _ = DefectCategory.objects.update_or_create(
                code=category_data['code'],
                defaults=category_data
            )
            self.stdout.write(f'Category {category_data["code"]} created/updated')

            for child_data in children:
                child_data['parent'] = parent
                DefectCategory.objects.update_or_create(
                    code=child_data['code'],
                    defaults=child_data
                )
                self.stdout.write(f'  Subcategory {child_data["code"]} created/updated')
