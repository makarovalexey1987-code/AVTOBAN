"""
Тесты дорожной адресации и гарантийных случаев.
"""
import pytest
from datetime import date, timedelta
from rest_framework import status

from apps.defects.models import Defect
from apps.objects.models import Object
from apps.inspections.models import Inspection
from .factories import (
    ObjectFactory,
    ObjectTypeFactory,
    DefectFactory,
    DefectCategoryFactory,
    DefectCriticalityFactory,
    DefectStatusFactory,
    InspectionFactory,
    InspectionStatusFactory,
)


@pytest.mark.django_db
class TestRoadAddressSerialization:
    """Сериализация road_address в API."""

    def test_object_returns_road_address(self, inspector_client, sample_object):
        sample_object.road_address = {'road_name': 'М-1', 'km': 125.5, 'picket': 250}
        sample_object.save()
        url = f'/api/v1/objects/{sample_object.id}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'road_address' in response.data
        assert response.data['road_address']['road_name'] == 'М-1'
        assert response.data['road_address']['km'] == 125.5

    def test_defect_returns_road_address(self, inspector_client, sample_defect):
        sample_defect.road_address = {'road_name': 'А-101', 'km': 50.0}
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['road_address']['road_name'] == 'А-101'

    def test_inspection_returns_road_address(self, inspector_client, sample_inspection):
        sample_inspection.road_address = {'road_name': 'М-2', 'km': 200.0}
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['road_address']['road_name'] == 'М-2'


@pytest.mark.django_db
class TestRoadAddressValidation:
    """Валидация road_address при создании и обновлении."""

    def test_object_create_with_valid_road_address(
        self, inspector_client, sample_object_type, inspector_user
    ):
        url = '/api/v1/objects/'
        data = {
            'name': 'Road Object',
            'code': 'OBJ-ROAD-001',
            'object_type_id': sample_object_type.id,
            'address': 'Test',
            'road_address': {'road_name': 'М-1', 'km': 100.5, 'picket': 100},
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['road_address']['road_name'] == 'М-1'
        assert response.data['road_address']['km'] == 100.5

    def test_object_create_with_invalid_road_address_missing_km(
        self, inspector_client, sample_object_type
    ):
        url = '/api/v1/objects/'
        data = {
            'name': 'Road Object',
            'code': 'OBJ-ROAD-002',
            'object_type_id': sample_object_type.id,
            'address': 'Test',
            'road_address': {'road_name': 'М-1'},
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_defect_create_with_valid_road_address(
        self, inspector_client, sample_object, sample_category, sample_criticality, draft_status
    ):
        url = '/api/v1/defects/'
        data = {
            'object_id': sample_object.id,
            'category_id': str(sample_category.id),
            'criticality_id': str(sample_criticality.id),
            'title': 'Defect with road',
            'description': 'Test',
            'road_address': {'road_name': 'М-1', 'km': 50.0},
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data.get('road_address', {}).get('road_name') == 'М-1'

    def test_defect_update_road_address(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/'
        data = {'road_address': {'road_name': 'А-102', 'km': 75.5}}
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        sample_defect.refresh_from_db()
        assert sample_defect.road_address.get('road_name') == 'А-102'


@pytest.mark.django_db
class TestWarrantyCase:
    """Проверка признака и валидации гарантийного случая."""

    def test_defect_process_type_default(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data.get('process_type') == 'STANDARD'
        assert response.data.get('is_warranty_case') is False

    def test_defect_create_warranty_type_within_period(
        self, inspector_client, sample_object, sample_category, sample_criticality, draft_status
    ):
        sample_object.warranty_start_date = date.today() - timedelta(days=30)
        sample_object.warranty_end_date = date.today() + timedelta(days=335)
        sample_object.save()
        url = '/api/v1/defects/'
        data = {
            'object_id': sample_object.id,
            'category_id': str(sample_category.id),
            'criticality_id': str(sample_criticality.id),
            'title': 'Warranty Defect',
            'description': 'Test',
            'process_type': 'WARRANTY',
            'detected_at': str(date.today()),
            'road_address': {'road_name': 'М-1', 'km': 50.0},
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['process_type'] == 'WARRANTY'
        assert response.data['is_warranty_case'] is True

    def test_defect_create_warranty_type_outside_period_fails(
        self, inspector_client, sample_object, sample_category, sample_criticality, draft_status
    ):
        sample_object.warranty_start_date = date.today() - timedelta(days=365)
        sample_object.warranty_end_date = date.today() - timedelta(days=30)
        sample_object.save()
        url = '/api/v1/defects/'
        data = {
            'object_id': sample_object.id,
            'category_id': str(sample_category.id),
            'criticality_id': str(sample_criticality.id),
            'title': 'Warranty Defect',
            'description': 'Test',
            'process_type': 'WARRANTY',
            'detected_at': str(date.today()),
            'road_address': {'road_name': 'М-1', 'km': 50.0},
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'detected_at' in response.data

    def test_defect_is_within_warranty_method(self, sample_defect, sample_object):
        sample_object.warranty_start_date = date.today() - timedelta(days=10)
        sample_object.warranty_end_date = date.today() + timedelta(days=355)
        sample_object.save()
        sample_defect.object = sample_object
        sample_defect.detected_at = date.today()
        sample_defect.save()
        assert sample_defect.is_within_warranty() is True


@pytest.mark.django_db
class TestRoadAddressAndWarrantyFilters:
    """Фильтры по road_address и process_type."""

    def test_defects_filter_by_process_type(
        self, inspector_client, sample_defect, sample_object, sample_category,
        sample_criticality, draft_status
    ):
        url = '/api/v1/defects/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        assert len(results) >= 1
        response_warranty = inspector_client.get(f'{url}?process_type=WARRANTY')
        assert response_warranty.status_code == status.HTTP_200_OK

    def test_defects_filter_by_is_warranty_case(
        self, inspector_client, sample_defect, sample_object
    ):
        sample_defect.process_type = Defect.ProcessType.WARRANTY
        sample_defect.save()
        url = '/api/v1/defects/?is_warranty_case=true'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        assert any(r.get('process_type') == 'WARRANTY' for r in results)

    def test_objects_filter_by_road_name(self, inspector_client, sample_object):
        sample_object.road_address = {'road_name': 'М-1', 'km': 100.0}
        sample_object.save()
        url = '/api/v1/objects/?road_name=М-1'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_defects_filter_by_road_km(self, inspector_client, sample_defect):
        sample_defect.road_address = {'road_name': 'М-1', 'km': 125.5}
        sample_defect.save()
        url = '/api/v1/defects/?road_km=125.5'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
