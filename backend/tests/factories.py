import uuid
from datetime import date, timedelta
import factory
from factory.django import DjangoModelFactory
from django.contrib.auth import get_user_model
from django.utils import timezone

from apps.users.models import Role, UserRole
from apps.objects.models import ObjectType, Contractor, Object, ObjectContractor
from apps.defects.models import (
    DefectCategory,
    DefectCriticality,
    DefectStatus,
    Defect,
    DefectDisputeReason,
    DefectMedia,
    DefectTemplate,
    StatusTransition,
)
from apps.inspections.models import (
    InspectionStatus,
    Inspection,
    InspectionParticipant,
)
from apps.notifications.models import (
    NotificationChannel,
    NotificationTemplate,
    NotificationType,
    Notification,
)
from apps.reports.models import ReportType, ReportTemplate, Report, ActType, Act

User = get_user_model()


class UserFactory(DjangoModelFactory):
    class Meta:
        model = User

    username = factory.Sequence(lambda n: f'user{n}')
    email = factory.LazyAttribute(lambda obj: f'{obj.username}@example.com')
    first_name = factory.Faker('first_name', locale='ru_RU')
    last_name = factory.Faker('last_name', locale='ru_RU')
    phone = factory.Faker('phone_number', locale='ru_RU')
    position = factory.Faker('job', locale='ru_RU')
    organization = factory.Faker('company', locale='ru_RU')
    is_active = True
    is_verified = True

    @factory.post_generation
    def password(self, create, extracted, **kwargs):
        password = extracted or 'testpassword123'
        self.set_password(password)
        if create:
            self.save()


class RoleFactory(DjangoModelFactory):
    class Meta:
        model = Role
        django_get_or_create = ('name',)

    name = factory.Iterator([
        Role.RoleName.ADMIN,
        Role.RoleName.INSPECTOR,
        Role.RoleName.CONTROLLER,
        Role.RoleName.OBJECT_RESPONSIBLE,
        Role.RoleName.CONTRACTOR,
    ])
    description = factory.LazyAttribute(lambda obj: f'Description for {obj.name}')
    permissions = factory.LazyFunction(list)


class UserRoleFactory(DjangoModelFactory):
    class Meta:
        model = UserRole

    user = factory.SubFactory(UserFactory)
    role = factory.SubFactory(RoleFactory)
    assigned_by = factory.SubFactory(UserFactory)


class ObjectTypeFactory(DjangoModelFactory):
    class Meta:
        model = ObjectType

    name = factory.Sequence(lambda n: f'Object Type {n}')
    description = factory.Faker('sentence', locale='ru_RU')
    is_active = True


class ContractorFactory(DjangoModelFactory):
    class Meta:
        model = Contractor

    name = factory.Faker('company', locale='ru_RU')
    inn = factory.Sequence(lambda n: f'{1000000000 + n:012d}'[:12])
    contact_person = factory.Faker('name', locale='ru_RU')
    contact_email = factory.Faker('company_email')
    contact_phone = factory.Faker('phone_number', locale='ru_RU')
    address = factory.Faker('address', locale='ru_RU')
    is_active = True


class ObjectFactory(DjangoModelFactory):
    class Meta:
        model = Object

    name = factory.Faker('street_name', locale='ru_RU')
    code = factory.Sequence(lambda n: f'OBJ-{n:05d}')
    object_type = factory.SubFactory(ObjectTypeFactory)
    address = factory.Faker('address', locale='ru_RU')
    road_address = factory.LazyFunction(lambda: {'road_name': 'М-1', 'km': 125.5, 'picket': 250})
    description = factory.Faker('paragraph', locale='ru_RU')
    passport_data = factory.LazyFunction(dict)
    warranty_start_date = factory.LazyFunction(lambda: date.today() - timedelta(days=365))
    warranty_end_date = factory.LazyFunction(lambda: date.today() + timedelta(days=365))
    responsible_user = factory.SubFactory(UserFactory)
    is_active = True
    is_deleted = False


class ObjectContractorFactory(DjangoModelFactory):
    class Meta:
        model = ObjectContractor

    object = factory.SubFactory(ObjectFactory)
    contractor = factory.SubFactory(ContractorFactory)
    work_type = factory.Faker('job', locale='ru_RU')
    road_zone = ''
    contract_number = factory.Sequence(lambda n: f'CONTRACT-{n:05d}')
    contract_date = factory.LazyFunction(lambda: date.today() - timedelta(days=30))
    warranty_start_date = factory.LazyFunction(lambda: date.today())
    warranty_end_date = factory.LazyFunction(lambda: date.today() + timedelta(days=365))
    is_active = True


class DefectCategoryFactory(DjangoModelFactory):
    class Meta:
        model = DefectCategory

    id = factory.LazyFunction(uuid.uuid4)
    name = factory.Sequence(lambda n: f'Category {n}')
    code = factory.Sequence(lambda n: f'CAT-{n:03d}')
    work_type = ''
    description = factory.Faker('sentence', locale='ru_RU')
    parent = None
    is_active = True


class DefectCriticalityFactory(DjangoModelFactory):
    class Meta:
        model = DefectCriticality

    id = factory.LazyFunction(uuid.uuid4)
    name = factory.Sequence(lambda n: f'Criticality {n}')
    code = factory.Sequence(lambda n: f'CRIT-{n:02d}')
    level = factory.Sequence(lambda n: n + 1)
    color = factory.Faker('hex_color')
    response_days = factory.Faker('random_int', min=1, max=7)
    resolution_days = factory.Faker('random_int', min=7, max=30)
    is_active = True


class DefectStatusFactory(DjangoModelFactory):
    class Meta:
        model = DefectStatus

    id = factory.LazyFunction(uuid.uuid4)
    name = factory.Sequence(lambda n: f'Status {n}')
    code = factory.Sequence(lambda n: f'STATUS-{n:02d}')
    color = factory.Faker('hex_color')
    order = factory.Sequence(lambda n: n)
    is_initial = False
    is_final = False
    is_active = True


class StatusTransitionFactory(DjangoModelFactory):
    class Meta:
        model = StatusTransition

    id = factory.LazyFunction(uuid.uuid4)
    from_status = factory.SubFactory(DefectStatusFactory)
    to_status = factory.SubFactory(DefectStatusFactory)
    allowed_roles = factory.LazyFunction(list)
    requires_comment = False
    is_active = True


class DefectFactory(DjangoModelFactory):
    class Meta:
        model = Defect

    id = factory.LazyFunction(uuid.uuid4)
    code = factory.Sequence(lambda n: f'DEF-{timezone.now().strftime("%Y%m%d")}-{n:05d}')
    object = factory.SubFactory(ObjectFactory)
    category = factory.SubFactory(DefectCategoryFactory)
    criticality = factory.SubFactory(DefectCriticalityFactory)
    status = factory.SubFactory(DefectStatusFactory)
    title = factory.Faker('sentence', nb_words=6, locale='ru_RU')
    description = factory.Faker('paragraph', locale='ru_RU')
    location = factory.Faker('street_address', locale='ru_RU')
    road_address = factory.LazyFunction(lambda: {'road_name': 'М-1', 'km': 125.5})
    process_type = Defect.ProcessType.STANDARD
    detected_at = factory.LazyFunction(date.today)
    response_deadline = factory.LazyFunction(lambda: date.today() + timedelta(days=3))
    resolution_deadline = factory.LazyFunction(lambda: date.today() + timedelta(days=14))
    assigned_contractor = factory.SubFactory(ContractorFactory)
    created_by = factory.SubFactory(UserFactory)
    source_defect = None
    is_deleted = False


class DefectMediaFactory(DjangoModelFactory):
    class Meta:
        model = DefectMedia

    id = factory.LazyFunction(uuid.uuid4)
    defect = factory.SubFactory(DefectFactory)
    file = factory.django.FileField(filename='test_image.jpg')
    file_type = DefectMedia.FileType.IMAGE
    file_size = factory.Faker('random_int', min=1000, max=5000000)
    uploaded_by = factory.SubFactory(UserFactory)


class DefectTemplateFactory(DjangoModelFactory):
    class Meta:
        model = DefectTemplate

    id = factory.LazyFunction(uuid.uuid4)
    name = factory.Sequence(lambda n: f'Template {n}')
    category = factory.SubFactory(DefectCategoryFactory)
    criticality = factory.SubFactory(DefectCriticalityFactory)
    title = factory.Faker('sentence', nb_words=6, locale='ru_RU')
    description = factory.Faker('paragraph', locale='ru_RU')
    is_active = True
    created_by = factory.SubFactory(UserFactory)


class InspectionStatusFactory(DjangoModelFactory):
    class Meta:
        model = InspectionStatus
        django_get_or_create = ('code',)

    name = factory.LazyAttribute(lambda obj: obj.code.replace('_', ' ').title())
    code = factory.Iterator([
        InspectionStatus.StatusCode.PLANNED,
        InspectionStatus.StatusCode.INVITED,
        InspectionStatus.StatusCode.CONFIRMED,
        InspectionStatus.StatusCode.IN_PROGRESS,
        InspectionStatus.StatusCode.COMPLETED,
        InspectionStatus.StatusCode.CANCELLED,
    ])
    color = factory.Faker('hex_color')
    order = factory.Sequence(lambda n: n)
    is_active = True


class InspectionFactory(DjangoModelFactory):
    class Meta:
        model = Inspection

    id = factory.LazyFunction(uuid.uuid4)
    code = factory.LazyFunction(Inspection.generate_code)
    object = factory.SubFactory(ObjectFactory)
    status = factory.SubFactory(InspectionStatusFactory)
    title = factory.Faker('sentence', nb_words=5, locale='ru_RU')
    description = factory.Faker('paragraph', locale='ru_RU')
    planned_date = factory.LazyFunction(lambda: date.today() + timedelta(days=7))
    planned_time = factory.Faker('time_object')
    location = factory.Faker('street_address', locale='ru_RU')
    road_address = factory.LazyFunction(lambda: {'road_name': 'М-1', 'km': 125.5})
    created_by = factory.SubFactory(UserFactory)
    is_deleted = False


class InspectionParticipantFactory(DjangoModelFactory):
    class Meta:
        model = InspectionParticipant

    id = factory.LazyFunction(uuid.uuid4)
    inspection = factory.SubFactory(InspectionFactory)
    user = factory.SubFactory(UserFactory)
    contractor = None
    role = InspectionParticipant.Role.INSPECTOR
    invitation_deadline = factory.LazyFunction(lambda: timezone.now() + timedelta(days=3))
    confirmation_status = InspectionParticipant.ConfirmationStatus.PENDING


class DefectDisputeReasonFactory(DjangoModelFactory):
    class Meta:
        model = DefectDisputeReason

    name = factory.Sequence(lambda n: f'Причина спора {n}')
    code = factory.Sequence(lambda n: f'DR-{n:03d}')
    description = factory.Faker('sentence', locale='ru_RU')
    is_active = True


class NotificationChannelFactory(DjangoModelFactory):
    class Meta:
        model = NotificationChannel
        django_get_or_create = ('code',)

    name = factory.LazyAttribute(lambda obj: obj.code.replace('_', ' ').title())
    code = factory.Iterator([
        NotificationChannel.ChannelCode.EMAIL,
        NotificationChannel.ChannelCode.IN_APP,
        NotificationChannel.ChannelCode.SMS,
    ])
    is_active = True


class NotificationTemplateFactory(DjangoModelFactory):
    class Meta:
        model = NotificationTemplate

    name = factory.Sequence(lambda n: f'Template {n}')
    code = factory.Sequence(lambda n: f'TEMPLATE-{n:03d}')
    channel = factory.SubFactory(NotificationChannelFactory)
    subject_template = factory.Faker('sentence', locale='ru_RU')
    body_template = factory.Faker('paragraph', locale='ru_RU')
    is_legally_significant = False
    is_active = True


class NotificationTypeFactory(DjangoModelFactory):
    class Meta:
        model = NotificationType

    name = factory.Sequence(lambda n: f'Notification Type {n}')
    code = factory.Sequence(lambda n: f'NOTIF-TYPE-{n:03d}')
    template = factory.SubFactory(NotificationTemplateFactory)
    description = factory.Faker('sentence', locale='ru_RU')
    is_active = True


class NotificationFactory(DjangoModelFactory):
    class Meta:
        model = Notification

    recipient = factory.SubFactory(UserFactory)
    notification_type = factory.SubFactory(NotificationTypeFactory)
    channel = factory.SubFactory(NotificationChannelFactory)
    subject = factory.Faker('sentence', locale='ru_RU')
    body = factory.Faker('paragraph', locale='ru_RU')
    is_read = False
    is_sent = True
    sent_at = factory.LazyFunction(timezone.now)
    is_legally_significant = False


class ReportTypeFactory(DjangoModelFactory):
    class Meta:
        model = ReportType

    name = factory.Sequence(lambda n: f'Report Type {n}')
    code = factory.Sequence(lambda n: f'REPORT-{n:03d}')
    description = factory.Faker('sentence', locale='ru_RU')
    available_formats = ['xlsx', 'pdf', 'csv']
    default_format = 'xlsx'
    is_active = True


class ReportTemplateFactory(DjangoModelFactory):
    class Meta:
        model = ReportTemplate

    report_type = factory.SubFactory(ReportTypeFactory)
    name = factory.Sequence(lambda n: f'Template {n}')
    version = '1.0'
    config = factory.LazyFunction(dict)
    is_default = False
    is_active = True


class ReportFactory(DjangoModelFactory):
    class Meta:
        model = Report

    code = factory.LazyFunction(Report.generate_code)
    report_type = factory.SubFactory(ReportTypeFactory)
    format = Report.Format.CSV
    parameters = factory.LazyFunction(dict)
    status = Report.Status.COMPLETED
    created_by = factory.SubFactory(UserFactory)
    file_size = 0


class ActTypeFactory(DjangoModelFactory):
    class Meta:
        model = ActType
        django_get_or_create = ('code',)

    name = factory.LazyAttribute(lambda obj: obj.code.replace('_', ' ').title())
    code = factory.Iterator([ActType.Code.INSPECTION_ACT, ActType.Code.RESOLUTION_ACT])
    is_active = True


class ActFactory(DjangoModelFactory):
    class Meta:
        model = Act

    act_type = factory.SubFactory(ActTypeFactory, code=ActType.Code.INSPECTION_ACT)
    act_number = factory.Sequence(lambda n: f'ACT-{timezone.now().year}-{n:04d}')
    act_date = factory.LazyFunction(date.today)
    related_object_type = factory.LazyFunction(
        lambda: __import__('django.contrib.contenttypes.models', fromlist=['ContentType'])
        .ContentType.objects.get_for_model(Inspection)
    )
    related_object_id = factory.LazyFunction(uuid.uuid4)
    created_by = factory.SubFactory(UserFactory)
