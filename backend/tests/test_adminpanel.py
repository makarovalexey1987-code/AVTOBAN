import pytest
import uuid
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status

from apps.users.models import Role
from apps.adminpanel.models import ImportJob, ExportJob, AuditLog
from .factories import RoleFactory, DefectCategoryFactory


@pytest.mark.django_db
class TestAdminPanelAccess:
    def test_audit_logs_admin_only(self, admin_client):
        url = '/api/v1/admin/audit/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_audit_logs_forbidden_for_inspector(self, inspector_client):
        url = '/api/v1/admin/audit/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_audit_logs_unauthorized(self, api_client):
        url = '/api/v1/admin/audit/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestRoles:
    def test_list_roles_admin(self, admin_client):
        RoleFactory.create_batch(2)
        url = '/api/v1/admin/roles/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 2

    def test_list_roles_forbidden_for_inspector(self, inspector_client):
        url = '/api/v1/admin/roles/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
class TestDictionaries:
    def test_list_defect_categories_admin(self, admin_client, sample_category):
        url = '/api/v1/admin/dictionaries/defect-categories/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)

    def test_list_object_types_admin(self, admin_client, sample_object_type):
        url = '/api/v1/admin/dictionaries/object-types/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_defect_statuses_admin(self, admin_client, draft_status):
        url = '/api/v1/admin/dictionaries/defect-statuses/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_dictionary_unknown_type(self, admin_client):
        url = '/api/v1/admin/dictionaries/unknown-type/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_list_inspection_types_admin(self, admin_client):
        url = '/api/v1/admin/dictionaries/inspection-types/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)
        codes = {item['code'] for item in response.data}
        assert 'PLANNED' in codes

    def test_create_inspection_type_admin(self, admin_client):
        url = '/api/v1/admin/dictionaries/inspection-types/'
        response = admin_client.post(
            url,
            {
                'name': 'Внеплановый',
                'code': 'UNPLANNED_TEST',
                'description': 'тест',
                'is_active': True,
            },
            format='json',
        )
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['code'] == 'UNPLANNED_TEST'

    def test_list_criticality_levels_alias_admin(self, admin_client):
        url = '/api/v1/admin/dictionaries/criticality-levels/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)

    def test_dictionary_forbidden_for_inspector(self, inspector_client):
        url = '/api/v1/admin/dictionaries/defect-categories/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
class TestImportExport:
    def test_list_import_jobs_admin(self, admin_client):
        url = '/api/v1/admin/import/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_export_jobs_admin(self, admin_client):
        url = '/api/v1/admin/export/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_import_forbidden_for_inspector(self, inspector_client):
        url = '/api/v1/admin/import/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
class TestUserAdmin:
    def test_list_users_admin(self, admin_client, user):
        url = '/api/v1/admin/users/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        assert isinstance(results, list)

    def test_get_user_roles_admin(self, admin_client, user, sample_role):
        from apps.users.models import UserRole
        UserRole.objects.create(user=user, role=sample_role)
        url = f'/api/v1/admin/users/{user.id}/roles/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)


@pytest.mark.django_db
class TestAdminSettings:
    def test_get_settings_admin_positive(self, admin_client):
        url = '/api/v1/admin/settings/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_patch_settings_admin_positive(self, admin_client):
        from apps.adminpanel.services import SystemSettingService
        SystemSettingService.get_all()
        setting = SystemSettingService.get_all()[0]
        url = f'/api/v1/admin/settings/{setting.key}/'
        data = {'value': True}
        response = admin_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK

    def test_settings_forbidden_for_inspector(self, inspector_client):
        url = '/api/v1/admin/settings/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
class TestAdminDeadlines:
    def test_get_deadlines_admin_positive(self, admin_client, sample_criticality):
        from apps.adminpanel.models import DeadlineConfig
        DeadlineConfig.objects.get_or_create(
            criticality=sample_criticality,
            defaults={
                'response_days': 3,
                'resolution_days': 14,
            }
        )
        url = '/api/v1/admin/deadlines/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_patch_deadlines_admin_positive(
        self, admin_client, sample_criticality
    ):
        from apps.adminpanel.models import DeadlineConfig
        config, _ = DeadlineConfig.objects.get_or_create(
            criticality=sample_criticality,
            defaults={
                'response_days': 3,
                'resolution_days': 14,
            }
        )
        url = f'/api/v1/admin/deadlines/{config.id}/'
        data = {'response_days': 5}
        response = admin_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK

    def test_deadlines_forbidden_for_inspector(self, inspector_client):
        url = '/api/v1/admin/deadlines/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
class TestAdminAuditEntity:
    def test_audit_entity_positive(
        self, admin_client, user, admin_user
    ):
        from django.contrib.contenttypes.models import ContentType
        ct = ContentType.objects.get_for_model(user)
        AuditLog.objects.create(
            user=admin_user,
            action=AuditLog.Action.UPDATE,
            entity_type=ct,
            entity_id=str(user.id),
            entity_repr=str(user),
        )
        url = f'/api/v1/admin/audit/entity/{ct.model}/{user.id}/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)

    def test_audit_entity_not_found(self, admin_client):
        url = '/api/v1/admin/audit/entity/nonexistent_type/99999/'
        response = admin_client.get(url)
        assert response.status_code in [
            status.HTTP_200_OK,
            status.HTTP_404_NOT_FOUND
        ]
        if response.status_code == status.HTTP_200_OK:
            assert response.data == []


@pytest.mark.django_db
class TestAdminAuditUser:
    def test_audit_user_positive(self, admin_client, user, admin_user):
        AuditLog.objects.create(
            user=user,
            action=AuditLog.Action.LOGIN,
            entity_repr='Login',
        )
        url = f'/api/v1/admin/audit/user/{user.id}/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)


@pytest.mark.django_db
class TestAdminImportTemplate:
    def test_import_template_positive(self, admin_client):
        url = '/api/v1/admin/import/template/OBJECTS/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_import_template_unknown_type(self, admin_client):
        url = '/api/v1/admin/import/template/unknown_type/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestAdminImportRetry:
    def test_import_retry_positive_failed_job(
        self, admin_client, admin_user
    ):
        job = ImportJob.objects.create(
            code=f'IMP-RETRY-{uuid.uuid4().hex}',
            import_type=ImportJob.ImportType.OBJECTS,
            file=SimpleUploadedFile(
                'test.csv',
                b'code,name\nOBJ-001,Test',
                content_type='text/csv'
            ),
            file_name='test.csv',
            status=ImportJob.Status.FAILED,
            created_by=admin_user,
        )
        url = f'/api/v1/admin/import/{job.id}/retry/'
        response = admin_client.post(url)
        assert response.status_code == status.HTTP_200_OK

    def test_import_retry_negative_non_failed(
        self, admin_client, admin_user
    ):
        job = ImportJob.objects.create(
            code=f'IMP-NO-RETRY-{uuid.uuid4().hex}',
            import_type=ImportJob.ImportType.OBJECTS,
            file=SimpleUploadedFile(
                'test.csv',
                b'code,name\nOBJ-001,Test',
                content_type='text/csv'
            ),
            file_name='test.csv',
            status=ImportJob.Status.COMPLETED,
            created_by=admin_user,
        )
        url = f'/api/v1/admin/import/{job.id}/retry/'
        response = admin_client.post(url)
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestAdminExport:
    def test_export_post_positive(self, admin_client):
        url = '/api/v1/admin/export/'
        data = {
            'export_type': ExportJob.ExportType.OBJECTS,
            'format': ExportJob.Format.XLSX,
            'filters': {},
        }
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED

    def test_export_post_inspections(self, admin_client):
        url = '/api/v1/admin/export/'
        data = {
            'export_type': ExportJob.ExportType.INSPECTIONS,
            'format': ExportJob.Format.CSV,
            'filters': {},
        }
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
class TestAdminResetPassword:
    def test_reset_password_admin_positive(self, admin_client, user):
        url = f'/api/v1/admin/users/{user.id}/reset-password/'
        response = admin_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'new_password' in response.data

    def test_reset_password_forbidden_for_contractor(
        self, contractor_client, user
    ):
        url = f'/api/v1/admin/users/{user.id}/reset-password/'
        response = contractor_client.post(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN
