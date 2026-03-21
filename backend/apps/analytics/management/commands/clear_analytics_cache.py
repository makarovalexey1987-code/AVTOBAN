from django.core.management.base import BaseCommand

from apps.analytics.cache import CacheService


class Command(BaseCommand):
    help = "Очистить кэш аналитики (дашборд, динамика, распределения)"

    def handle(self, *args, **options):
        try:
            CacheService.invalidate_analytics()
            self.stdout.write(self.style.SUCCESS("Кэш аналитики очищен"))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"Ошибка: {e}"))
