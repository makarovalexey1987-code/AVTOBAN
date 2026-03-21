import pytest
from datetime import date, timedelta
from rest_framework import status

from apps.objects.models import Object, ObjectContractor, ObjectChangeLog
from .factories import ObjectFactory, ContractorFactory, ObjectTypeFactory


# --- ObjectTypeViewSet (/api/v1/objects/types/) ---


@pytest.mark.django_db
class TestObjectTypeViewSet:
    def test_list_types(self, inspector_client):
        ObjectTypeFactory.create_batch(2)
        url = '/api/v1/objects/types/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        assert len(results) >= 2

    def test_list_types_admin(self, admin_client):
        ObjectTypeFactory.create_batch(2)
        url = '/api/v1/objects/types/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_create_type(self, inspector_client):
        url = '/api/v1/objects/types/'
        data = {'name': 'New Type', 'description': 'Test description', 'is_active': True}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == 'New Type'
        assert response.data['is_active'] is True

    def test_create_type_admin(self, admin_client):
        url = '/api/v1/objects/types/'
        data = {'name': 'Admin Type', 'description': 'Admin created'}
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED

    def test_retrieve_type(self, inspector_client, sample_object_type):
        url = f'/api/v1/objects/types/{sample_object_type.id}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == sample_object_type.id
        assert response.data['name'] == sample_object_type.name

    def test_update_type(self, inspector_client, sample_object_type):
        url = f'/api/v1/objects/types/{sample_object_type.id}/'
        data = {'name': 'Updated Type Name', 'description': 'Updated desc'}
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['name'] == 'Updated Type Name'

    def test_delete_type(self, inspector_client, sample_object_type):
        url = f'/api/v1/objects/types/{sample_object_type.id}/'
        response = inspector_client.delete(url)
        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_types_unauthorized(self, api_client):
        url = '/api/v1/objects/types/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_types_create_unauthorized(self, api_client):
        url = '/api/v1/objects/types/'
        data = {'name': 'Unauth Type', 'description': 'Test'}
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_types_create_forbidden_contractor(self, contractor_client):
        url = '/api/v1/objects/types/'
        data = {'name': 'Contractor Type', 'description': 'Should fail'}
        response = contractor_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_403_FORBIDDEN


# --- ContractorViewSet (/api/v1/objects/contractors/) ---


@pytest.mark.django_db
class TestContractorViewSet:
    def test_list_contractors(self, inspector_client):
        ContractorFactory.create_batch(2)
        url = '/api/v1/objects/contractors/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        assert len(results) >= 2

    def test_create_contractor(self, inspector_client):
        url = '/api/v1/objects/contractors/'
        data = {
            'name': 'New Contractor LLC',
            'inn': '1234567890',
            'contact_person': 'Ivan Ivanov',
            'contact_email': 'test@contractor.ru',
            'contact_phone': '+79991234567',
            'address': 'Moscow, Red Square 1',
            'is_active': True,
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == 'New Contractor LLC'
        assert response.data['inn'] == '1234567890'

    def test_retrieve_contractor(self, inspector_client, sample_contractor):
        url = f'/api/v1/objects/contractors/{sample_contractor.id}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == sample_contractor.id
        assert response.data['name'] == sample_contractor.name

    def test_update_contractor(self, inspector_client, sample_contractor):
        url = f'/api/v1/objects/contractors/{sample_contractor.id}/'
        data = {'name': 'Updated Contractor Name', 'contact_person': 'Petr Petrov'}
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['name'] == 'Updated Contractor Name'

    def test_contractor_activate(self, inspector_client, sample_contractor):
        sample_contractor.is_active = False
        sample_contractor.save()
        url = f'/api/v1/objects/contractors/{sample_contractor.id}/activate/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'activated'
        sample_contractor.refresh_from_db()
        assert sample_contractor.is_active is True

    def test_contractor_deactivate(self, inspector_client, sample_contractor):
        url = f'/api/v1/objects/contractors/{sample_contractor.id}/deactivate/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'deactivated'
        sample_contractor.refresh_from_db()
        assert sample_contractor.is_active is False

    def test_contractors_unauthorized(self, api_client):
        url = '/api/v1/objects/contractors/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_contractors_create_unauthorized(self, api_client):
        url = '/api/v1/objects/contractors/'
        data = {'name': 'Test', 'inn': '1234567890'}
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_contractors_create_forbidden_contractor(self, contractor_client):
        url = '/api/v1/objects/contractors/'
        data = {'name': 'Contractor LLC', 'inn': '9876543210'}
        response = contractor_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_contractor_retrieve_not_found(self, inspector_client):
        url = '/api/v1/objects/contractors/99999/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_contractor_activate_not_found(self, inspector_client):
        url = '/api/v1/objects/contractors/99999/activate/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_contractor_create_duplicate_inn(self, inspector_client, sample_contractor):
        url = '/api/v1/objects/contractors/'
        data = {
            'name': 'Another Contractor',
            'inn': sample_contractor.inn,
            'contact_person': 'Test',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_contractor_create_invalid_inn(self, inspector_client):
        url = '/api/v1/objects/contractors/'
        data = {
            'name': 'Invalid INN Contractor',
            'inn': 'invalid',
            'contact_person': 'Test',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


# --- Object CRUD ---


@pytest.mark.django_db
class TestCreateObject:
    def test_create_object_success(self, inspector_client, sample_object_type, inspector_user):
        url = '/api/v1/objects/'
        data = {
            'name': 'New Building',
            'code': 'OBJ-NEW-001',
            'object_type_id': sample_object_type.id,
            'address': 'Test Address 123',
            'description': 'Test description',
            'warranty_start_date': str(date.today()),
            'warranty_end_date': str(date.today() + timedelta(days=365)),
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['name'] == 'New Building'
        assert response.data['code'] == 'OBJ-NEW-001'

    def test_create_object_duplicate_code(self, inspector_client, sample_object, sample_object_type):
        url = '/api/v1/objects/'
        data = {
            'name': 'Another Building',
            'code': sample_object.code,
            'object_type': sample_object_type.id,
            'address': 'Test Address 456',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_object_missing_required_fields(self, inspector_client):
        url = '/api/v1/objects/'
        data = {
            'name': 'Incomplete Building',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_object_unauthorized(self, api_client, sample_object_type):
        url = '/api/v1/objects/'
        data = {
            'name': 'New Building',
            'code': 'OBJ-NEW-002',
            'object_type': sample_object_type.id,
            'address': 'Test Address',
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestUpdateObject:
    def test_update_object_success(self, inspector_client, sample_object):
        url = f'/api/v1/objects/{sample_object.id}/'
        data = {
            'name': 'Updated Building Name',
            'description': 'Updated description',
        }
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['name'] == 'Updated Building Name'

    def test_update_object_not_found(self, inspector_client):
        url = '/api/v1/objects/99999/'
        data = {'name': 'Updated Name'}
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_update_object_full(self, inspector_client, sample_object, sample_object_type):
        url = f'/api/v1/objects/{sample_object.id}/'
        data = {
            'name': 'Fully Updated Building',
            'code': sample_object.code,
            'object_type': sample_object_type.id,
            'address': 'New Address 789',
            'description': 'Fully updated description',
        }
        response = inspector_client.put(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestArchiveObject:
    def test_archive_object_success(self, inspector_client, sample_object):
        url = f'/api/v1/objects/{sample_object.id}/archive/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'archived'
        sample_object.refresh_from_db()
        assert sample_object.is_deleted is True

    def test_archive_object_not_found(self, inspector_client):
        url = '/api/v1/objects/99999/archive/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_archive_creates_log(self, inspector_client, sample_object):
        url = f'/api/v1/objects/{sample_object.id}/archive/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        log = ObjectChangeLog.objects.filter(
            object=sample_object,
            action=ObjectChangeLog.Action.ARCHIVE
        ).first()
        assert log is not None


@pytest.mark.django_db
class TestRestoreObject:
    def test_restore_object_success(self, inspector_client, sample_object):
        sample_object.soft_delete()
        url = f'/api/v1/objects/{sample_object.id}/restore/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'restored'
        sample_object.refresh_from_db()
        assert sample_object.is_deleted is False

    def test_restore_object_not_archived(self, inspector_client, sample_object):
        url = f'/api/v1/objects/{sample_object.id}/restore/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_restore_creates_log(self, inspector_client, sample_object):
        sample_object.soft_delete()
        url = f'/api/v1/objects/{sample_object.id}/restore/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        log = ObjectChangeLog.objects.filter(
            object=sample_object,
            action=ObjectChangeLog.Action.RESTORE
        ).first()
        assert log is not None


@pytest.mark.django_db
class TestListObjectsWithFilters:
    def test_list_objects(self, authenticated_client, sample_object):
        url = '/api/v1/objects/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'results' in response.data or isinstance(response.data, list)

    def test_list_objects_filter_by_type(self, authenticated_client, sample_object):
        url = f'/api/v1/objects/?object_type={sample_object.object_type.id}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_objects_filter_by_code(self, authenticated_client, sample_object):
        url = f'/api/v1/objects/?code={sample_object.code}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_objects_filter_by_active(self, authenticated_client, sample_object):
        url = '/api/v1/objects/?is_active=true'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_objects_excludes_deleted(self, authenticated_client, sample_object):
        sample_object.soft_delete()
        url = '/api/v1/objects/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        ids = [obj['id'] for obj in results]
        assert sample_object.id not in ids

    def test_list_objects_ordering(self, authenticated_client):
        ObjectFactory.create_batch(3)
        url = '/api/v1/objects/?ordering=-created_at'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_objects_search(self, authenticated_client, sample_object):
        url = f'/api/v1/objects/?search={sample_object.name[:5]}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestAssignContractor:
    def test_assign_contractor_success(self, inspector_client, sample_object, sample_contractor):
        url = f'/api/v1/objects/{sample_object.id}/contractors/add/'
        data = {
            'contractor_id': sample_contractor.id,
            'work_type': 'General Construction',
            'contract_number': 'CONTRACT-001',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert ObjectContractor.objects.filter(
            object=sample_object,
            contractor=sample_contractor
        ).exists()

    def test_assign_contractor_not_found(self, inspector_client, sample_object):
        url = f'/api/v1/objects/{sample_object.id}/contractors/add/'
        data = {
            'contractor': 99999,
            'work_type': 'General Construction',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_list_object_contractors(self, inspector_client, sample_object, sample_contractor):
        ObjectContractor.objects.create(
            object=sample_object,
            contractor=sample_contractor,
            work_type='Test Work',
        )
        url = f'/api/v1/objects/{sample_object.id}/contractors/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 1

    def test_remove_contractor(self, inspector_client, sample_object, sample_contractor):
        ObjectContractor.objects.create(
            object=sample_object,
            contractor=sample_contractor,
            work_type='Test Work',
        )
        url = f'/api/v1/objects/{sample_object.id}/contractors/{sample_contractor.id}/'
        response = inspector_client.delete(url)
        assert response.status_code == status.HTTP_200_OK
        oc = ObjectContractor.objects.filter(
            object=sample_object,
            contractor=sample_contractor
        ).first()
        assert oc is not None and oc.is_active is False


@pytest.mark.django_db
class TestObjectHistory:
    def test_get_object_history(self, inspector_client, sample_object):
        url = f'/api/v1/objects/{sample_object.id}/history/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)

    def test_history_records_create(self, inspector_client, sample_object_type):
        url = '/api/v1/objects/'
        data = {
            'name': 'History Test Building',
            'code': 'OBJ-HIST-001',
            'object_type_id': sample_object_type.id,
            'address': 'History Test Address',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        obj_id = response.data['id']
        log = ObjectChangeLog.objects.filter(
            object_id=obj_id,
            action=ObjectChangeLog.Action.CREATE
        ).first()
        assert log is not None

    def test_history_records_update(self, inspector_client, sample_object):
        url = f'/api/v1/objects/{sample_object.id}/'
        data = {'name': 'History Update Test'}
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        log = ObjectChangeLog.objects.filter(
            object=sample_object,
            action=ObjectChangeLog.Action.UPDATE
        ).first()
        assert log is not None

    def test_get_object_defects(self, inspector_client, sample_object, sample_defect):
        url = f'/api/v1/objects/{sample_object.id}/defects/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
