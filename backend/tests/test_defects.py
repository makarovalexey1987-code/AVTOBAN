import pytest
from datetime import date, timedelta
from io import BytesIO
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status

from apps.defects.models import Defect, DefectMedia, StatusHistory, DefectTemplate
from apps.notifications.models import Notification
from .factories import (
    DefectFactory,
    DefectTemplateFactory,
    DefectStatusFactory,
    DefectMediaFactory,
    StatusTransitionFactory,
    ObjectContractorFactory,
)


def _valid_defect_create_payload(sample_object, sample_category, sample_criticality, **overrides):
    """Минимальный валидный payload для создания дефекта (с обязательным road_address)."""
    data = {
        'object_id': sample_object.id,
        'category_id': str(sample_category.id),
        'criticality_id': str(sample_criticality.id),
        'title': 'New Defect Title',
        'road_address': {'road_name': 'М-1', 'km': 50.0},
    }
    data.update(overrides)
    return data


@pytest.mark.django_db
class TestCreateDefect:
    """Позитивные и негативные тесты POST /api/v1/defects/."""

    def test_create_defect_success(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(
            sample_object, sample_category, sample_criticality,
            description='Detailed defect description',
            location='Building A, Floor 2',
            detected_at=str(date.today()),
        )
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['title'] == 'New Defect Title'
        assert 'code' in response.data
        assert response.data.get('road_address', {}).get('road_name') == 'М-1'

    def test_create_defect_full_payload(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        sample_contractor,
        draft_status,
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(
            sample_object, sample_category, sample_criticality,
            description='Full description',
            location='Location A',
            process_type='STANDARD',
            detected_at=str(date.today()),
            assigned_contractor_id=sample_contractor.id,
        )
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['description'] == 'Full description'
        assert response.data['location'] == 'Location A'
        assert response.data['process_type'] == 'STANDARD'
        assert response.data.get('assigned_contractor') is not None

    def test_create_defect_warranty_within_period(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        sample_object.warranty_start_date = date.today() - timedelta(days=30)
        sample_object.warranty_end_date = date.today() + timedelta(days=335)
        sample_object.save()
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(
            sample_object, sample_category, sample_criticality,
            process_type='WARRANTY',
            detected_at=str(date.today()),
        )
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['process_type'] == 'WARRANTY'
        assert response.data['is_warranty_case'] is True

    def test_create_defect_side_effects(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(
            sample_object, sample_category, sample_criticality,
        )
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        defect_id = response.data['id']
        assert response.data['code']
        assert response.data['status'] is not None
        assert str(response.data['status'].get('id')) == str(draft_status.id)
        history_url = f'/api/v1/defects/{defect_id}/history/'
        history_response = inspector_client.get(history_url)
        assert history_response.status_code == status.HTTP_200_OK
        assert isinstance(history_response.data, list)
        assert len(history_response.data) >= 1

    def test_create_defect_missing_required_fields(self, inspector_client):
        url = '/api/v1/defects/'
        data = {
            'title': 'Incomplete Defect',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_defect_unauthorized(
        self, api_client, sample_object, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(
            sample_object, sample_category, sample_criticality,
        )
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_create_defect_invalid_token(self, api_client, sample_object, sample_category, sample_criticality):
        url = '/api/v1/defects/'
        api_client.credentials(HTTP_AUTHORIZATION='Bearer invalid-token')
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_create_defect_missing_road_address(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
    ):
        url = '/api/v1/defects/'
        data = {
            'object_id': sample_object.id,
            'category_id': str(sample_category.id),
            'criticality_id': str(sample_criticality.id),
            'title': 'No road address',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_road_address_null(self, inspector_client, sample_object, sample_category, sample_criticality):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['road_address'] = None
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_road_address_empty_dict(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['road_address'] = {}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_road_address_not_object(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['road_address'] = 'not-an-object'
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_road_address_missing_road_name(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['road_address'] = {'km': 50.0}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_road_address_missing_km(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['road_address'] = {'road_name': 'М-1'}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_road_address_invalid_km_negative(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['road_address'] = {'road_name': 'М-1', 'km': -1}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_road_address_invalid_km_not_number(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['road_address'] = {'road_name': 'М-1', 'km': 'not-a-number'}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_road_address_invalid_picket(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['road_address'] = {'road_name': 'М-1', 'km': 50.0, 'picket': -1}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'road_address' in response.data

    def test_create_defect_nonexistent_object(
        self, inspector_client, sample_category, sample_criticality
    ):
        url = '/api/v1/defects/'
        data = {
            'object_id': 999999,
            'category_id': str(sample_category.id),
            'criticality_id': str(sample_criticality.id),
            'title': 'Defect',
            'road_address': {'road_name': 'М-1', 'km': 50.0},
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'object_id' in response.data or 'object' in response.data

    def test_create_defect_nonexistent_category(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        import uuid
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['category_id'] = str(uuid.uuid4())
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'category_id' in response.data or 'category' in response.data

    def test_create_defect_nonexistent_criticality(
        self, inspector_client, sample_object, sample_category, sample_criticality
    ):
        import uuid
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['criticality_id'] = str(uuid.uuid4())
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'criticality_id' in response.data or 'criticality' in response.data

    def test_create_defect_deleted_object(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        sample_object.is_deleted = True
        sample_object.save()
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'object_id' in response.data or 'object' in response.data

    def test_create_defect_inactive_category(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        from .factories import DefectCategoryFactory
        inactive_cat = DefectCategoryFactory(is_active=False)
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['category_id'] = str(inactive_cat.id)
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'category_id' in response.data or 'category' in response.data

    def test_create_defect_inactive_criticality(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        from .factories import DefectCriticalityFactory
        inactive_crit = DefectCriticalityFactory(is_active=False)
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['criticality_id'] = str(inactive_crit.id)
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'criticality_id' in response.data or 'criticality' in response.data

    def test_create_defect_nonexistent_assigned_contractor(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['assigned_contractor_id'] = 999999
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'assigned_contractor_id' in response.data or 'assigned_contractor' in response.data

    def test_create_defect_warranty_outside_period(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        sample_object.warranty_start_date = date.today() - timedelta(days=365)
        sample_object.warranty_end_date = date.today() - timedelta(days=30)
        sample_object.save()
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(
            sample_object, sample_category, sample_criticality,
            process_type='WARRANTY',
            detected_at=str(date.today()),
        )
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'detected_at' in response.data

    def test_create_defect_repeated_warranty_same_section(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        sample_object.warranty_start_date = date.today() - timedelta(days=30)
        sample_object.warranty_end_date = date.today() + timedelta(days=335)
        sample_object.save()
        road_address = {'road_name': 'М-1', 'km': 100.0, 'picket': 50}
        url = '/api/v1/defects/'
        data_first = _valid_defect_create_payload(
            sample_object, sample_category, sample_criticality,
            process_type='WARRANTY',
            detected_at=str(date.today()),
            road_address=road_address,
        )
        response_first = inspector_client.post(url, data_first, format='json')
        assert response_first.status_code == status.HTTP_201_CREATED
        data_second = _valid_defect_create_payload(
            sample_object, sample_category, sample_criticality,
            title='Second warranty defect',
            process_type='WARRANTY',
            detected_at=str(date.today()),
            road_address=road_address,
        )
        response_second = inspector_client.post(url, data_second, format='json')
        assert response_second.status_code == status.HTTP_400_BAD_REQUEST
        detail = response_second.data.get('detail', '') or str(response_second.data)
        if isinstance(detail, list):
            detail = ' '.join(str(m) for m in detail)
        else:
            detail = str(detail)
        assert 'Повторный гарантийный' in detail or 'repeated' in detail.lower()

    def test_create_defect_detected_at_defaults_to_today(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        assert 'detected_at' not in data or data.get('detected_at') is None
        if 'detected_at' in data:
            del data['detected_at']
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data.get('detected_at') == str(date.today())

    def test_create_defect_invalid_process_type(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        url = '/api/v1/defects/'
        data = _valid_defect_create_payload(sample_object, sample_category, sample_criticality)
        data['process_type'] = 'INVALID_TYPE'
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert 'process_type' in response.data

    def test_create_defect_empty_body(self, inspector_client):
        url = '/api/v1/defects/'
        response = inspector_client.post(url, {}, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestCopyDefect:
    def test_copy_defect_success(self, inspector_client, sample_defect, draft_status):
        url = f'/api/v1/defects/{sample_defect.id}/from-copy/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_201_CREATED
        assert str(response.data['source_defect']) == str(sample_defect.id)
        assert response.data['id'] != str(sample_defect.id)

    def test_copy_defect_not_found(self, inspector_client):
        import uuid
        url = f'/api/v1/defects/{uuid.uuid4()}/from-copy/'
        response = inspector_client.post(url)
        assert response.status_code in [status.HTTP_404_NOT_FOUND, status.HTTP_400_BAD_REQUEST]


@pytest.mark.django_db
class TestCreateFromTemplate:
    def test_create_from_template_success(
        self,
        inspector_client,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
    ):
        template = DefectTemplateFactory(
            category=sample_category,
            criticality=sample_criticality,
        )
        url = f'/api/v1/defects/{template.id}/from-template/'
        data = {
            'object_id': sample_object.id,
            'detected_at': str(date.today()),
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED

    def test_create_from_template_not_found(self, inspector_client, sample_object):
        import uuid
        url = f'/api/v1/defects/{uuid.uuid4()}/from-template/'
        data = {
            'object_id': sample_object.id,
            'detected_at': str(date.today()),
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code in [status.HTTP_404_NOT_FOUND, status.HTTP_400_BAD_REQUEST]


@pytest.mark.django_db
class TestChangeStatus:
    def test_change_status_success(
        self,
        inspector_client,
        sample_defect,
        assigned_status,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['registered']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/status/'
        data = {
            'status_id': str(defect_statuses['assigned'].id),
            'comment': 'Assigning to contractor',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert StatusHistory.objects.filter(defect=sample_defect).exists()

    def test_change_status_with_comment(
        self,
        inspector_client,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['registered']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/status/'
        data = {
            'status_id': str(defect_statuses['assigned'].id),
            'comment': 'Status change comment',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestInvalidStatusTransition:
    def test_invalid_status_transition(
        self,
        inspector_client,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['draft']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/status/'
        data = {
            'status_id': str(defect_statuses['closed'].id),
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestAssignContractor:
    def test_assign_contractor_success(
        self,
        inspector_client,
        sample_defect,
        sample_contractor,
    ):
        url = f'/api/v1/defects/{sample_defect.id}/assign-contractor/'
        data = {
            'contractor_id': sample_contractor.id,
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        sample_defect.refresh_from_db()
        assert sample_defect.assigned_contractor == sample_contractor
        assert sample_defect.status.code == 'ASSIGNED'
        assert StatusHistory.objects.filter(
            defect=sample_defect,
            to_status__code='ASSIGNED',
        ).exists()

    def test_assign_contractor_sends_notifications_to_inspector_and_contractor(
        self,
        inspector_client,
        sample_defect,
        sample_contractor,
        contractor_user_for_sample_contractor,
        inspector_user,
        defect_assigned_notification_type,
    ):
        url = f'/api/v1/defects/{sample_defect.id}/assign-contractor/'
        data = {
            'contractor_id': sample_contractor.id,
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK

        assert Notification.objects.filter(
            recipient=contractor_user_for_sample_contractor,
            notification_type__code='DEFECT_ASSIGNED',
            related_object_id=sample_defect.id,
        ).exists()
        assert Notification.objects.filter(
            recipient=inspector_user,
            notification_type__code='DEFECT_ASSIGNED',
            related_object_id=sample_defect.id,
        ).exists()

    def test_assign_contractor_not_found(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/assign-contractor/'
        data = {
            'contractor_id': 99999,
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestAcceptWork:
    def test_accept_work_success(
        self,
        contractor_client_for_sample_contractor,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['assigned']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/accept/'
        response = contractor_client_for_sample_contractor.post(url)
        assert response.status_code == status.HTTP_200_OK
        sample_defect.refresh_from_db()
        assert sample_defect.status.code == 'IN_PROGRESS'

    def test_accept_work_wrong_status(
        self,
        contractor_client_for_sample_contractor,
        sample_defect,
        defect_statuses,
    ):
        sample_defect.status = defect_statuses['new']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/accept/'
        response = contractor_client_for_sample_contractor.post(url)
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_accept_work_forbidden_for_inspector(
        self,
        inspector_client,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['assigned']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/accept/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestInitiateDispute:
    def test_initiate_dispute_success(
        self,
        contractor_client,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['assigned']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/dispute/'
        data = {
            'reason': 'Dispute reason explanation',
        }
        response = contractor_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK

    def test_initiate_dispute_missing_reason(
        self,
        contractor_client,
        sample_defect,
        defect_statuses,
    ):
        sample_defect.status = defect_statuses['assigned']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/dispute/'
        data = {}
        response = contractor_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestResolveDefectDispute:
    def test_resolve_dispute_return_to_work(
        self,
        controller_client,
        contractor_client_for_sample_contractor,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['assigned']
        sample_defect.save()
        url_dispute = f'/api/v1/defects/{sample_defect.id}/dispute/'
        contractor_client_for_sample_contractor.post(
            url_dispute,
            {'reason': 'Dispute reason explanation text'},
            format='json',
        )
        sample_defect.refresh_from_db()
        assert sample_defect.status.code == 'IN_DISPUTE'

        url_resolve = f'/api/v1/defects/{sample_defect.id}/resolve-dispute/'
        response = controller_client.post(
            url_resolve,
            {'outcome': 'return_to_work', 'resolution': 'Принято решение вернуть в работу'},
            format='json',
        )
        assert response.status_code == status.HTTP_200_OK
        sample_defect.refresh_from_db()
        assert sample_defect.status.code == 'IN_PROGRESS'
        assert sample_defect.dispute_resolution_comment

    def test_resolve_dispute_reject(
        self,
        inspector_client,
        contractor_client_for_sample_contractor,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['assigned']
        sample_defect.save()
        contractor_client_for_sample_contractor.post(
            f'/api/v1/defects/{sample_defect.id}/dispute/',
            {'reason': 'Dispute reason explanation text'},
            format='json',
        )
        sample_defect.refresh_from_db()
        url_resolve = f'/api/v1/defects/{sample_defect.id}/resolve-dispute/'
        response = inspector_client.post(
            url_resolve,
            {'outcome': 'reject', 'resolution': 'Дефект отклонён по результатам спора'},
            format='json',
        )
        assert response.status_code == status.HTTP_200_OK
        sample_defect.refresh_from_db()
        assert sample_defect.status.code == 'REJECTED'


@pytest.mark.django_db
class TestSubmitResolution:
    def test_submit_resolution_success(
        self,
        contractor_client_for_sample_contractor,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['in_progress']
        sample_defect.save()
        DefectMediaFactory(defect=sample_defect)
        url = f'/api/v1/defects/{sample_defect.id}/submit-resolution/'
        data = {
            'comment': 'Work completed successfully',
        }
        response = contractor_client_for_sample_contractor.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        sample_defect.refresh_from_db()
        assert sample_defect.status.code == 'ON_REVIEW'


@pytest.mark.django_db
class TestConfirmClosure:
    def test_confirm_closure_success(
        self,
        inspector_client,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['on_review']
        sample_defect.save()
        DefectMediaFactory(defect=sample_defect)
        url = f'/api/v1/defects/{sample_defect.id}/confirm/'
        data = {
            'comment': 'Confirmed closure',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        sample_defect.refresh_from_db()
        assert sample_defect.status.code == 'CLOSED'


@pytest.mark.django_db
class TestRejectClosure:
    def test_reject_closure_success(
        self,
        inspector_client,
        sample_defect,
        defect_statuses,
        status_transitions,
    ):
        sample_defect.status = defect_statuses['on_review']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/reject/'
        data = {
            'comment': 'Work not completed properly',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        sample_defect.refresh_from_db()
        assert sample_defect.status.code == 'IN_PROGRESS'

    def test_reject_closure_missing_comment(
        self,
        inspector_client,
        sample_defect,
        defect_statuses,
    ):
        sample_defect.status = defect_statuses['on_review']
        sample_defect.save()
        url = f'/api/v1/defects/{sample_defect.id}/reject/'
        data = {}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestCheckDuplicates:
    def test_check_duplicates_found(
        self,
        inspector_client,
        sample_defect,
    ):
        url = '/api/v1/defects/duplicates/'
        data = {
            'object_id': sample_defect.object.id,
            'category_id': str(sample_defect.category.id),
            'location': sample_defect.location,
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)

    def test_check_duplicates_not_found(
        self,
        inspector_client,
        sample_object,
        sample_category,
    ):
        url = '/api/v1/defects/duplicates/'
        data = {
            'object_id': sample_object.id,
            'category_id': str(sample_category.id),
            'location': 'Unique Location XYZ',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestUploadMedia:
    def test_upload_media_success(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/media/'
        image_content = BytesIO(b'\x89PNG\r\n\x1a\n' + b'\x00' * 100)
        image = SimpleUploadedFile(
            'test_image.png',
            image_content.getvalue(),
            content_type='image/png'
        )
        data = {
            'file': image,
            'file_type': 'IMAGE',
        }
        response = inspector_client.post(url, data, format='multipart')
        assert response.status_code == status.HTTP_201_CREATED
        assert DefectMedia.objects.filter(defect=sample_defect).exists()

    def test_get_defect_media(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/media/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)

    def test_upload_media_invalid_type(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/media/'
        file_content = BytesIO(b'invalid content')
        file = SimpleUploadedFile(
            'test.txt',
            file_content.getvalue(),
            content_type='text/plain'
        )
        data = {
            'file': file,
            'file_type': 'INVALID',
        }
        response = inspector_client.post(url, data, format='multipart')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestDefectHistory:
    def test_get_defect_history(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/history/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)

    def test_defect_routes(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/routes/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestContractorDefectVisibility:
    def test_contractor_sees_unassigned_defect_on_linked_object(
        self,
        contractor_client_for_sample_contractor,
        sample_object,
        sample_category,
        sample_criticality,
        registered_status,
        inspector_user,
        sample_contractor,
    ):
        ObjectContractorFactory(
            object=sample_object,
            contractor=sample_contractor,
            work_type='matrix_wt',
            road_zone='',
            is_active=True,
        )
        orphan = DefectFactory(
            object=sample_object,
            category=sample_category,
            criticality=sample_criticality,
            status=registered_status,
            assigned_contractor=None,
            created_by=inspector_user,
        )

        url = '/api/v1/defects/'
        response = contractor_client_for_sample_contractor.get(url)

        assert response.status_code == status.HTTP_200_OK
        data = response.data.get('results', response.data)
        ids = {str(item['id']) for item in data}
        assert str(orphan.id) in ids


@pytest.mark.django_db
class TestDefectFilters:
    def test_list_serializer_includes_table_fields(self, authenticated_client, sample_defect):
        DefectMediaFactory(defect=sample_defect)

        url = '/api/v1/defects/'
        response = authenticated_client.get(url)

        assert response.status_code == status.HTTP_200_OK
        data = response.data.get('results', response.data) if isinstance(response.data, dict) else response.data
        item = next(entry for entry in data if str(entry['id']) == str(sample_defect.id))

        assert item['object_id'] == str(sample_defect.object_id)
        assert item['category_id'] == str(sample_defect.category_id)
        assert item['criticality_id'] == str(sample_defect.criticality_id)
        assert item['status_id'] == str(sample_defect.status_id)
        assert item['status_code'] == sample_defect.status.code
        assert item['assigned_contractor_id'] == sample_defect.assigned_contractor_id
        assert item['media_count'] == 1

    def test_filter_by_status(self, authenticated_client, sample_defect):
        url = f'/api/v1/defects/?status={sample_defect.status.id}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_filter_by_object(self, authenticated_client, sample_defect):
        url = f'/api/v1/defects/?object={sample_defect.object.id}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_filter_by_category(self, authenticated_client, sample_defect):
        url = f'/api/v1/defects/?category={sample_defect.category.id}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_filter_by_criticality(self, authenticated_client, sample_defect):
        url = f'/api/v1/defects/?criticality={sample_defect.criticality.id}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_get_overdue_defects(self, authenticated_client):
        url = '/api/v1/defects/overdue/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_get_awaiting_response(self, authenticated_client):
        url = '/api/v1/defects/awaiting-response/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_filter_by_deadline_status_due_soon(self, authenticated_client, sample_defect):
        sample_defect.response_deadline = date.today() + timedelta(days=2)
        sample_defect.save(update_fields=['response_deadline'])

        url = '/api/v1/defects/?deadline_status=due_soon'
        response = authenticated_client.get(url)

        assert response.status_code == status.HTTP_200_OK
        data = response.data.get('results', response.data) if isinstance(response.data, dict) else response.data
        ids = {str(item['id']) for item in data}
        assert str(sample_defect.id) in ids


@pytest.mark.django_db
class TestDefectReferenceEndpoints:
    """Reference endpoints: categories, criticalities, statuses, templates, transitions."""

    def test_categories_list_200(self, inspector_client, sample_category):
        url = '/api/v1/defects/categories/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        data = response.data.get('results', response.data) if isinstance(response.data, dict) else response.data
        assert data is not None

    def test_categories_list_401(self, api_client):
        url = '/api/v1/defects/categories/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_criticalities_list_200(self, inspector_client, sample_criticality):
        url = '/api/v1/defects/criticalities/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_criticalities_list_401(self, api_client):
        url = '/api/v1/defects/criticalities/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_statuses_list_200(self, inspector_client, draft_status):
        url = '/api/v1/defects/statuses/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_statuses_list_401(self, api_client):
        url = '/api/v1/defects/statuses/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_templates_list_200(self, inspector_client, sample_category, sample_criticality):
        DefectTemplateFactory(
            category=sample_category,
            criticality=sample_criticality,
        )
        url = '/api/v1/defects/templates/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_templates_list_401(self, api_client):
        url = '/api/v1/defects/templates/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_transitions_list_200(self, inspector_client, status_transitions):
        url = '/api/v1/defects/transitions/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_transitions_list_401(self, api_client):
        url = '/api/v1/defects/transitions/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestDefectGroups:
    """Groups: list (GET), create (POST)."""

    def test_groups_list_200(self, inspector_client, sample_defect):
        url = '/api/v1/defects/groups/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_groups_list_401(self, api_client):
        url = '/api/v1/defects/groups/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_groups_create_201(
        self,
        inspector_client,
        sample_defect,
    ):
        url = '/api/v1/defects/groups/'
        data = {
            'name': 'Test Group',
            'defect_ids': [str(sample_defect.id)],
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data.get('name') == 'Test Group'

    def test_groups_create_401(self, api_client, sample_defect):
        url = '/api/v1/defects/groups/'
        data = {
            'name': 'Test Group',
            'defect_ids': [str(sample_defect.id)],
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestDefectGroupAction:
    """POST /api/v1/defects/group/ with defect_ids and name."""

    def test_group_action_201(
        self,
        inspector_client,
        sample_defect,
    ):
        url = '/api/v1/defects/group/'
        data = {
            'name': 'Grouped Defects',
            'defect_ids': [str(sample_defect.id)],
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data.get('name') == 'Grouped Defects'

    def test_group_action_401(self, api_client, sample_defect):
        url = '/api/v1/defects/group/'
        data = {
            'name': 'Grouped Defects',
            'defect_ids': [str(sample_defect.id)],
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_group_action_400_invalid_ids(self, inspector_client):
        import uuid
        url = '/api/v1/defects/group/'
        data = {
            'name': 'Invalid Group',
            'defect_ids': [str(uuid.uuid4())],
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestCheckDuplicatesGet:
    """GET /api/v1/defects/check-duplicates/ with query params."""

    def test_check_duplicates_get_200(
        self,
        inspector_client,
        sample_defect,
        sample_object,
        sample_category,
    ):
        url = (
            f'/api/v1/defects/check-duplicates/'
            f'?object_id={sample_object.id}&category_id={sample_category.id}&location={sample_defect.location}'
        )
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'is_duplicate' in response.data
        assert 'similar_defects' in response.data

    def test_check_duplicates_get_401(
        self,
        api_client,
        sample_object,
        sample_category,
    ):
        url = (
            f'/api/v1/defects/check-duplicates/'
            f'?object_id={sample_object.id}&category_id={sample_category.id}&location=SomeLocation'
        )
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_check_duplicates_get_400_missing_params(self, inspector_client):
        url = '/api/v1/defects/check-duplicates/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestDefectSoftDelete:
    """DELETE /api/v1/defects/{id}/soft_delete/."""

    def test_soft_delete_204(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/soft_delete/'
        response = inspector_client.delete(url)
        assert response.status_code == status.HTTP_204_NO_CONTENT
        sample_defect.refresh_from_db()
        assert sample_defect.is_deleted is True

    def test_soft_delete_401(self, api_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/soft_delete/'
        response = api_client.delete(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_soft_delete_404(self, inspector_client):
        import uuid
        url = f'/api/v1/defects/{uuid.uuid4()}/soft_delete/'
        response = inspector_client.delete(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
class TestDefectCrud:
    """Defect CRUD: retrieve (GET), update (PATCH), delete if supported."""

    def test_defect_retrieve_200(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data.get('id') == str(sample_defect.id)
        assert response.data.get('title') == sample_defect.title

    def test_defect_retrieve_401(self, api_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_defect_retrieve_404(self, inspector_client):
        import uuid
        url = f'/api/v1/defects/{uuid.uuid4()}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_defect_update_200(
        self,
        inspector_client,
        sample_defect,
    ):
        url = f'/api/v1/defects/{sample_defect.id}/'
        data = {'title': 'Updated Defect Title'}
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data.get('title') == 'Updated Defect Title'

    def test_defect_update_401(self, api_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/'
        data = {'title': 'Updated Title'}
        response = api_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_defect_delete_204(self, inspector_client, sample_defect):
        url = f'/api/v1/defects/{sample_defect.id}/'
        response = inspector_client.delete(url)
        assert response.status_code in (status.HTTP_204_NO_CONTENT, status.HTTP_200_OK)
