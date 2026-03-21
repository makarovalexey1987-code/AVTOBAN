"""Привязка пользователя портала подрядчика к организации, по которой есть дефекты."""

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db.models import Count

from apps.defects.models import Defect
from apps.objects.models import Contractor
from apps.users.models import Role, UserRole

SEED_CONTRACTOR_INN = '770000000001'
DEFAULT_EMAIL = 'contractor@example.com'


class Command(BaseCommand):
    help = (
        'Привязывает пользователя (по умолчанию contractor@example.com) к подрядчику: '
        'приоритет — сидовый ООО Автодор (ИНН 770000000001), если на него назначены дефекты; '
        'иначе — подрядчик с наибольшим числом назначенных дефектов; '
        'если дефектов с подрядчиком нет — сидовый подрядчик, если он есть в БД.'
    )

    def add_arguments(self, parser):
        parser.add_argument(
            '--email',
            default=DEFAULT_EMAIL,
            help=f'Email пользователя (по умолчанию {DEFAULT_EMAIL})',
        )

    def handle(self, *args, **options):
        email = options['email']
        User = get_user_model()
        user = User.objects.filter(email=email).first()
        if not user:
            self.stderr.write(self.style.ERROR(f'Пользователь с email {email} не найден.'))
            return

        seed = Contractor.objects.filter(inn=SEED_CONTRACTOR_INN).first()
        contractor = None

        if seed and Defect.objects.filter(is_deleted=False, assigned_contractor=seed).exists():
            contractor = seed
            self.stdout.write(
                self.style.SUCCESS(
                    f'Выбран сидовый подрядчик (ИНН {SEED_CONTRACTOR_INN}): {seed.name}'
                )
            )
        else:
            top = (
                Defect.objects.filter(is_deleted=False, assigned_contractor__isnull=False)
                .values('assigned_contractor_id')
                .annotate(n=Count('id'))
                .order_by('-n')
                .first()
            )
            if top:
                contractor = Contractor.objects.get(pk=top['assigned_contractor_id'])
                self.stdout.write(
                    self.style.SUCCESS(
                        f'Выбран подрядчик с max. числом дефектов: {contractor.name} '
                        f'(id={contractor.pk}, дефектов: {top["n"]})'
                    )
                )
            elif seed:
                contractor = seed
                self.stdout.write(
                    self.style.WARNING(
                        'Нет дефектов с назначенным подрядчиком; привязка к сидовому подрядчику.'
                    )
                )
            else:
                self.stderr.write(
                    self.style.ERROR('В БД нет сидового подрядчика и нет дефектов с подрядчиком.')
                )
                return

        user.contractor = contractor
        user.organization = contractor.name
        user.save()

        role = Role.objects.filter(name=Role.RoleName.CONTRACTOR).first()
        if role:
            UserRole.objects.get_or_create(user=user, role=role)

        self.stdout.write(
            self.style.SUCCESS(f'Пользователь {email} привязан к «{contractor.name}» (id={contractor.pk}).')
        )
