import pytest
from datetime import date, timedelta
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import Role, UserRole
from apps.objects.models import ObjectType, Contractor, Object
from apps.defects.models import (
    DefectCategory,
    DefectCriticality,
    DefectStatus,
    Defect,
    StatusTransition,
)
from apps.inspections.models import InspectionStatus, Inspection
from apps.notifications.models import (
    NotificationChannel,
    NotificationTemplate,
    NotificationType,
)

from .factories import (
    UserFactory,
    RoleFactory,
    ObjectTypeFactory,
    ContractorFactory,
    ObjectFactory,
    DefectCategoryFactory,
    DefectCriticalityFactory,
    DefectStatusFactory,
    StatusTransitionFactory,
    DefectFactory,
    InspectionStatusFactory,
    InspectionFactory,
    DefectDisputeReasonFactory,
    NotificationChannelFactory,
    NotificationTemplateFactory,
    NotificationTypeFactory,
)

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def create_user(db):
    def make_user(**kwargs):
        defaults = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'testpassword123',
        }
        defaults.update(kwargs)
        password = defaults.pop('password')
        user = User.objects.create(**defaults)
        user.set_password(password)
        user.save()
        return user
    return make_user


@pytest.fixture
def user(db):
    return UserFactory()


@pytest.fixture
def admin_user(db):
    user = UserFactory(
        username='admin',
        email='admin@example.com',
        is_staff=True,
        is_superuser=True,
    )
    admin_role = RoleFactory(name=Role.RoleName.ADMIN)
    UserRole.objects.create(user=user, role=admin_role)
    return user


@pytest.fixture
def inspector_user(db):
    user = UserFactory(
        username='inspector',
        email='inspector@example.com',
    )
    inspector_role = RoleFactory(name=Role.RoleName.INSPECTOR)
    UserRole.objects.create(user=user, role=inspector_role)
    return user


@pytest.fixture
def contractor_user(db):
    user = UserFactory(
        username='contractor',
        email='contractor@example.com',
    )
    contractor_role = RoleFactory(name=Role.RoleName.CONTRACTOR)
    UserRole.objects.create(user=user, role=contractor_role)
    return user


@pytest.fixture
def contractor_user_with_contractor(db):
    contractor = ContractorFactory()
    user = UserFactory(
        username='contractor_linked',
        email='contractor_linked@example.com',
        contractor=contractor,
    )
    contractor_role = RoleFactory(name=Role.RoleName.CONTRACTOR)
    UserRole.objects.create(user=user, role=contractor_role)
    return user


@pytest.fixture
def controller_user(db):
    user = UserFactory(
        username='controller',
        email='controller@example.com',
    )
    controller_role = RoleFactory(name=Role.RoleName.CONTROLLER)
    UserRole.objects.create(user=user, role=controller_role)
    return user


@pytest.fixture
def authenticated_client(api_client, user):
    refresh = RefreshToken.for_user(user)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return api_client


@pytest.fixture
def admin_client(api_client, admin_user):
    refresh = RefreshToken.for_user(admin_user)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return api_client


@pytest.fixture
def inspector_client(api_client, inspector_user):
    refresh = RefreshToken.for_user(inspector_user)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return api_client


@pytest.fixture
def controller_client(api_client, controller_user):
    refresh = RefreshToken.for_user(controller_user)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return api_client


@pytest.fixture
def contractor_client(api_client, contractor_user):
    refresh = RefreshToken.for_user(contractor_user)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return api_client


@pytest.fixture
def contractor_user_for_sample_contractor(db, sample_contractor):
    user = UserFactory(
        username='contractor_sample',
        email='contractor_sample@example.com',
        contractor=sample_contractor,
    )
    contractor_role = RoleFactory(name=Role.RoleName.CONTRACTOR)
    UserRole.objects.create(user=user, role=contractor_role)
    return user


@pytest.fixture
def contractor_client_for_sample_contractor(api_client, contractor_user_for_sample_contractor):
    refresh = RefreshToken.for_user(contractor_user_for_sample_contractor)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return api_client


@pytest.fixture
def contractor_client_with_contractor(api_client, contractor_user_with_contractor):
    refresh = RefreshToken.for_user(contractor_user_with_contractor)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return api_client


@pytest.fixture
def tokens(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


@pytest.fixture
def sample_role(db):
    return RoleFactory(name=Role.RoleName.INSPECTOR)


@pytest.fixture
def sample_object_type(db):
    return ObjectTypeFactory()


@pytest.fixture
def sample_contractor(db):
    return ContractorFactory()


@pytest.fixture
def sample_object(db, sample_object_type, user):
    return ObjectFactory(
        object_type=sample_object_type,
        responsible_user=user,
    )


@pytest.fixture
def sample_category(db):
    return DefectCategoryFactory()


@pytest.fixture
def sample_criticality(db):
    return DefectCriticalityFactory(
        level=1,
        response_days=3,
        resolution_days=14,
    )


@pytest.fixture
def new_status(db):
    return DefectStatusFactory(
        name='Новый',
        code='NEW',
        is_initial=True,
        order=0,
    )


@pytest.fixture
def draft_status(new_status):
    return new_status


@pytest.fixture
def registered_status(new_status):
    return new_status


@pytest.fixture
def assigned_status(db):
    return DefectStatusFactory(
        name='Назначен',
        code='ASSIGNED',
        order=2,
    )


@pytest.fixture
def in_progress_status(db):
    return DefectStatusFactory(
        name='В устранении',
        code='IN_PROGRESS',
        order=3,
    )


@pytest.fixture
def on_review_status(db):
    return DefectStatusFactory(
        name='На проверке',
        code='ON_REVIEW',
        order=4,
    )


@pytest.fixture
def closed_status(db):
    return DefectStatusFactory(
        name='Снят',
        code='CLOSED',
        is_final=True,
        order=5,
    )


@pytest.fixture
def disputed_status(db):
    return DefectStatusFactory(
        name='В споре',
        code='IN_DISPUTE',
        order=6,
    )


@pytest.fixture
def rejected_status(db):
    return DefectStatusFactory(
        name='Отклонен',
        code='REJECTED',
        is_final=True,
        order=7,
    )


@pytest.fixture
def defect_statuses(
    new_status,
    assigned_status,
    in_progress_status,
    on_review_status,
    closed_status,
    disputed_status,
    rejected_status,
):
    return {
        'new': new_status,
        'draft': new_status,
        'registered': new_status,
        'assigned': assigned_status,
        'in_progress': in_progress_status,
        'on_review': on_review_status,
        'closed': closed_status,
        'disputed': disputed_status,
        'rejected': rejected_status,
    }


@pytest.fixture
def status_transitions(defect_statuses):
    transitions = []
    transitions.append(StatusTransitionFactory(
        from_status=defect_statuses['new'],
        to_status=defect_statuses['assigned'],
        allowed_roles=['ADMIN', 'INSPECTOR', 'CONTROLLER'],
    ))
    transitions.append(StatusTransitionFactory(
        from_status=defect_statuses['assigned'],
        to_status=defect_statuses['in_progress'],
        allowed_roles=['CONTRACTOR'],
    ))
    transitions.append(StatusTransitionFactory(
        from_status=defect_statuses['assigned'],
        to_status=defect_statuses['disputed'],
        allowed_roles=['CONTRACTOR'],
        requires_comment=True,
    ))
    transitions.append(StatusTransitionFactory(
        from_status=defect_statuses['in_progress'],
        to_status=defect_statuses['on_review'],
        allowed_roles=['CONTRACTOR'],
    ))
    transitions.append(StatusTransitionFactory(
        from_status=defect_statuses['on_review'],
        to_status=defect_statuses['closed'],
        allowed_roles=['ADMIN', 'INSPECTOR', 'CONTROLLER'],
    ))
    transitions.append(StatusTransitionFactory(
        from_status=defect_statuses['on_review'],
        to_status=defect_statuses['in_progress'],
        allowed_roles=['ADMIN', 'INSPECTOR', 'CONTROLLER'],
        requires_comment=True,
    ))
    transitions.append(StatusTransitionFactory(
        from_status=defect_statuses['disputed'],
        to_status=defect_statuses['in_progress'],
        allowed_roles=['ADMIN', 'INSPECTOR', 'CONTROLLER'],
        requires_comment=True,
    ))
    transitions.append(StatusTransitionFactory(
        from_status=defect_statuses['disputed'],
        to_status=defect_statuses['rejected'],
        allowed_roles=['ADMIN', 'INSPECTOR', 'CONTROLLER'],
        requires_comment=True,
    ))
    return transitions


@pytest.fixture
def sample_defect(
    db,
    sample_object,
    sample_category,
    sample_criticality,
    new_status,
    sample_contractor,
    inspector_user,
):
    return DefectFactory(
        object=sample_object,
        category=sample_category,
        criticality=sample_criticality,
        status=new_status,
        assigned_contractor=sample_contractor,
        created_by=inspector_user,
    )


@pytest.fixture
def inspection_statuses(db):
    statuses = {}
    for code in InspectionStatus.StatusCode.values:
        statuses[code.lower()] = InspectionStatusFactory(code=code)
    return statuses


@pytest.fixture
def sample_inspection(db, sample_object, inspection_statuses, inspector_user):
    return InspectionFactory(
        object=sample_object,
        status=inspection_statuses['planned'],
        created_by=inspector_user,
    )


@pytest.fixture
def sample_defect_dispute_reason(db):
    return DefectDisputeReasonFactory(code='OTHER', name='Другое')


@pytest.fixture
def notification_channel(db):
    return NotificationChannelFactory(code=NotificationChannel.ChannelCode.IN_APP)


@pytest.fixture
def notification_template(db, notification_channel):
    return NotificationTemplateFactory(channel=notification_channel)


@pytest.fixture
def notification_type(db, notification_template):
    return NotificationTypeFactory(template=notification_template)


@pytest.fixture
def defect_assigned_notification_type(db):
    ch, _ = NotificationChannel.objects.get_or_create(
        code=NotificationChannel.ChannelCode.IN_APP,
        defaults={'name': 'В приложении', 'is_active': True},
    )
    tmpl, _ = NotificationTemplate.objects.update_or_create(
        code='DEFECT_ASSIGNED_INAPP',
        defaults={
            'name': 'Дефект назначен (В приложении)',
            'channel': ch,
            'subject_template': 'Назначен дефект $defect_code',
            'body_template': (
                'Дефект $defect_code назначен подрядчику $contractor_name. '
                'Назначил: $assigned_by'
            ),
            'is_legally_significant': False,
            'is_active': True,
        },
    )
    nt, _ = NotificationType.objects.update_or_create(
        code='DEFECT_ASSIGNED',
        defaults={
            'name': 'Дефект назначен',
            'template': tmpl,
            'is_active': True,
        },
    )
    return nt


@pytest.fixture
def inspection_participation_confirmed_notification_type(db):
    """Тип INSPECTION_PARTICIPATION_CONFIRMED для тестов confirm осмотра."""
    ch, _ = NotificationChannel.objects.get_or_create(
        code=NotificationChannel.ChannelCode.IN_APP,
        defaults={'name': 'В приложении', 'is_active': True},
    )
    tmpl, _ = NotificationTemplate.objects.update_or_create(
        code='INSPECTION_PARTICIPATION_CONFIRMED_INAPP',
        defaults={
            'name': 'Подтверждено участие в осмотре (В приложении)',
            'channel': ch,
            'subject_template': 'Участие в осмотре подтверждено',
            'body_template': (
                '$participant_name подтвердил участие в осмотре $inspection_code ($object_name). '
                'Подтвердил: $confirmer_name'
            ),
            'is_legally_significant': False,
            'is_active': True,
        },
    )
    nt, _ = NotificationType.objects.update_or_create(
        code='INSPECTION_PARTICIPATION_CONFIRMED',
        defaults={
            'name': 'Подтверждено участие в осмотре',
            'template': tmpl,
            'is_active': True,
        },
    )
    return nt
