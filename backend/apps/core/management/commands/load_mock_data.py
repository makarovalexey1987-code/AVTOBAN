"""
Команда загрузки моковых данных: справочники + тестовые пользователи, объекты, дефекты, осмотры.
Запуск: python manage.py load_mock_data [--clear] [--users N] [--objects N] [--defects N] [--inspections N]
"""
from django.core.management import call_command
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Загрузить справочные данные и сгенерировать моковые данные (пользователи, объекты, дефекты, осмотры)"

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Очистить существующие моковые данные перед генерацией',
        )
        parser.add_argument(
            '--users',
            type=int,
            default=10,
            help='Количество пользователей (по умолчанию: 10)',
        )
        parser.add_argument(
            '--objects',
            type=int,
            default=10,
            help='Количество объектов (по умолчанию: 10)',
        )
        parser.add_argument(
            '--defects',
            type=int,
            default=100,
            help='Количество дефектов (по умолчанию: 100)',
        )
        parser.add_argument(
            '--inspections',
            type=int,
            default=20,
            help='Количество осмотров (по умолчанию: 20)',
        )

    def handle(self, *args, **options):
        self.stdout.write("Загрузка справочных данных...")
        call_command('seed_reference_data')
        self.stdout.write(self.style.SUCCESS("Справочные данные загружены."))

        self.stdout.write("Генерация моковых данных...")
        call_command(
            'generate_mock_data',
            clear=options['clear'],
            users=options['users'],
            objects=options['objects'],
            defects=options['defects'],
            inspections=options['inspections'],
        )
        self.stdout.write(self.style.SUCCESS("Моковые данные загружены в проект."))
