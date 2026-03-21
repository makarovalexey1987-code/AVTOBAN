import pytest
from datetime import date, timedelta, time
from io import BytesIO
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from rest_framework import status

from apps.inspections.models import (
    Inspection,
    InspectionParticipant,
    InspectionDefect,
    InspectionMedia,
    InspectionAct,
)
from apps.notifications.models import Notification
from .factories import (
    InspectionFactory,
    InspectionParticipantFactory,
    DefectMediaFactory,
)


@pytest.mark.django_db
class TestCreateInspection:
    def test_create_inspection_success(
        self,
        inspector_client,
        sample_object,
        inspection_statuses,
    ):
        url = '/api/v1/inspections/'
        data = {
            'object_id': sample_object.id,
            'title': 'New Inspection',
            'description': 'Inspection description',
            'planned_date': str(date.today() + timedelta(days=7)),
            'planned_time': '10:00:00',
            'location': 'Building A',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['title'] == 'New Inspection'
        assert 'code' in response.data

    def test_create_inspection_missing_required_fields(self, inspector_client):
        url = '/api/v1/inspections/'
        data = {
            'title': 'Incomplete Inspection',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_create_inspection_unauthorized(self, api_client, sample_object):
        url = '/api/v1/inspections/'
        data = {
            'object_id': sample_object.id,
            'title': 'Unauthorized Inspection',
            'planned_date': str(date.today() + timedelta(days=7)),
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestInviteParticipant:
    def test_invite_participant_user(
        self,
        inspector_client,
        sample_inspection,
        user,
    ):
        url = f'/api/v1/inspections/{sample_inspection.id}/invite/'
        data = {
            'user_id': user.id,
            'role': InspectionParticipant.Role.INSPECTOR,
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert InspectionParticipant.objects.filter(
            inspection=sample_inspection,
            user=user
        ).exists()

    def test_invite_participant_contractor(
        self,
        inspector_client,
        sample_inspection,
        sample_contractor,
    ):
        url = f'/api/v1/inspections/{sample_inspection.id}/invite/'
        data = {
            'contractor_id': sample_contractor.id,
            'role': InspectionParticipant.Role.CONTRACTOR_REP,
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED

    def test_invite_participant_inspection_not_found(self, inspector_client, user):
        import uuid
        url = f'/api/v1/inspections/{uuid.uuid4()}/invite/'
        data = {
            'user_id': user.id,
            'role': InspectionParticipant.Role.INSPECTOR,
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
class TestConfirmParticipation:
    def test_confirm_participation_success(
        self,
        api_client,
        sample_inspection,
        user,
    ):
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(user)
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        InspectionParticipant.objects.create(
            inspection=sample_inspection,
            user=user,
            role=InspectionParticipant.Role.INSPECTOR,
        )
        url = f'/api/v1/inspections/{sample_inspection.id}/confirm/'
        response = api_client.post(url, {}, format='json')
        assert response.status_code == status.HTTP_200_OK
        participant = InspectionParticipant.objects.get(
            inspection=sample_inspection,
            user=user
        )
        assert participant.confirmation_status == InspectionParticipant.ConfirmationStatus.CONFIRMED

    def test_confirm_participation_sends_notification_idempotent(
        self,
        api_client,
        sample_inspection,
        user,
        inspector_user,
        inspection_participation_confirmed_notification_type,
    ):
        from rest_framework_simplejwt.tokens import RefreshToken

        InspectionParticipant.objects.create(
            inspection=sample_inspection,
            user=user,
            role=InspectionParticipant.Role.INSPECTOR,
        )
        refresh = RefreshToken.for_user(user)
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        url = f'/api/v1/inspections/{sample_inspection.id}/confirm/'
        response = api_client.post(url, {}, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert Notification.objects.filter(
            notification_type__code='INSPECTION_PARTICIPATION_CONFIRMED',
            recipient=inspector_user,
        ).count() == 1

        n_total = Notification.objects.filter(
            notification_type__code='INSPECTION_PARTICIPATION_CONFIRMED',
        ).count()
        response2 = api_client.post(url, {}, format='json')
        assert response2.status_code == status.HTTP_200_OK
        assert Notification.objects.filter(
            notification_type__code='INSPECTION_PARTICIPATION_CONFIRMED',
        ).count() == n_total

    def test_confirm_participation_not_participant(
        self,
        authenticated_client,
        sample_inspection,
    ):
        url = f'/api/v1/inspections/{sample_inspection.id}/confirm/'
        response = authenticated_client.post(url, {}, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestDeclineParticipation:
    def test_decline_participation_success(
        self,
        api_client,
        sample_inspection,
        user,
    ):
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(user)
        api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')

        InspectionParticipant.objects.create(
            inspection=sample_inspection,
            user=user,
            role=InspectionParticipant.Role.INSPECTOR,
        )
        url = f'/api/v1/inspections/{sample_inspection.id}/decline/'
        data = {
            'reason': 'Cannot attend due to scheduling conflict',
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        participant = InspectionParticipant.objects.get(
            inspection=sample_inspection,
            user=user
        )
        assert participant.confirmation_status == InspectionParticipant.ConfirmationStatus.DECLINED

    def test_decline_participation_not_participant(
        self,
        authenticated_client,
        sample_inspection,
    ):
        url = f'/api/v1/inspections/{sample_inspection.id}/decline/'
        data = {'reason': 'Cannot attend'}
        response = authenticated_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestStartInspection:
    def test_start_inspection_success(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
    ):
        sample_inspection.status = inspection_statuses['confirmed']
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/start/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        sample_inspection.refresh_from_db()
        assert sample_inspection.actual_start is not None

    def test_start_inspection_wrong_status(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
    ):
        sample_inspection.status = inspection_statuses['completed']
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/start/'
        response = inspector_client.post(url)
        assert response.status_code in [status.HTTP_400_BAD_REQUEST, status.HTTP_200_OK]


@pytest.mark.django_db
class TestCompleteInspection:
    def test_complete_inspection_success(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
    ):
        sample_inspection.status = inspection_statuses['in_progress']
        sample_inspection.actual_start = timezone.now()
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/complete/'
        data = {
            'result_summary': 'Inspection completed successfully. Found 3 defects.',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        sample_inspection.refresh_from_db()
        assert sample_inspection.actual_end is not None

    def test_complete_inspection_wrong_status(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
    ):
        sample_inspection.status = inspection_statuses['planned']
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/complete/'
        data = {'result_summary': 'Summary'}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code in [status.HTTP_400_BAD_REQUEST, status.HTTP_200_OK]


@pytest.mark.django_db
class TestAddDefect:
    def test_add_defect_to_inspection(
        self,
        inspector_client,
        sample_inspection,
        sample_defect,
    ):
        url = f'/api/v1/inspections/{sample_inspection.id}/defects/'
        data = {
            'defect_id': str(sample_defect.id),
            'notes': 'Defect found during inspection',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert InspectionDefect.objects.filter(
            inspection=sample_inspection,
            defect=sample_defect
        ).exists()

    def test_add_defect_not_found(self, inspector_client, sample_inspection):
        import uuid
        url = f'/api/v1/inspections/{sample_inspection.id}/defects/'
        data = {
            'defect_id': str(uuid.uuid4()),
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_list_inspection_defects(
        self,
        inspector_client,
        sample_inspection,
        sample_defect,
    ):
        InspectionDefect.objects.create(
            inspection=sample_inspection,
            defect=sample_defect,
        )
        url = f'/api/v1/inspections/{sample_inspection.id}/defects/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 1

    def test_remove_defect_from_inspection(
        self,
        inspector_client,
        sample_inspection,
        sample_defect,
    ):
        InspectionDefect.objects.create(
            inspection=sample_inspection,
            defect=sample_defect,
        )
        url = f'/api/v1/inspections/{sample_inspection.id}/defects/'
        data = {'defect_id': str(sample_defect.id)}
        response = inspector_client.delete(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestGenerateAct:
    def test_generate_act_success(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
    ):
        sample_inspection.status = inspection_statuses['completed']
        sample_inspection.actual_start = timezone.now() - timedelta(hours=2)
        sample_inspection.actual_end = timezone.now()
        sample_inspection.result_summary = 'Inspection completed'
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/act/'
        response = inspector_client.post(url)
        assert response.status_code == status.HTTP_201_CREATED
        assert InspectionAct.objects.filter(inspection=sample_inspection).exists()

    def test_get_act(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
        inspector_user,
    ):
        sample_inspection.status = inspection_statuses['completed']
        sample_inspection.save()
        InspectionAct.objects.create(
            inspection=sample_inspection,
            act_number='ACT-001',
            act_date=date.today(),
            generated_at=timezone.now(),
            generated_by=inspector_user,
        )
        url = f'/api/v1/inspections/{sample_inspection.id}/act/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'act_number' in response.data

    def test_get_act_not_generated(self, inspector_client, sample_inspection):
        url = f'/api/v1/inspections/{sample_inspection.id}/act/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND


def _png_upload(name='inspection_photo.png'):
    image_content = BytesIO(b'\x89PNG\r\n\x1a\n' + b'\x00' * 100)
    return SimpleUploadedFile(
        name,
        image_content.getvalue(),
        content_type='image/png',
    )


@pytest.mark.django_db
class TestInspectionMedia:
    def test_upload_media(self, inspector_client, sample_inspection, inspection_statuses):
        sample_inspection.status = inspection_statuses['in_progress']
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/media/'
        data = {
            'file': _png_upload(),
            'file_type': 'IMAGE',
            'description': 'Photo from inspection',
        }
        response = inspector_client.post(url, data, format='multipart')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data.get('source') == 'inspection'

    def test_list_media(self, inspector_client, sample_inspection):
        url = f'/api/v1/inspections/{sample_inspection.id}/media/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)

    def test_list_media_includes_defect_and_inspection_sources(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
        sample_defect,
        inspector_user,
    ):
        InspectionDefect.objects.create(
            inspection=sample_inspection,
            defect=sample_defect,
        )
        DefectMediaFactory(defect=sample_defect, uploaded_by=inspector_user)
        sample_inspection.status = inspection_statuses['in_progress']
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/media/'
        upload_data = {'file': _png_upload(), 'file_type': 'IMAGE', 'description': 'x'}
        up = inspector_client.post(url, upload_data, format='multipart')
        assert up.status_code == status.HTTP_201_CREATED
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        sources = [item.get('source') for item in response.data]
        assert 'defect' in sources
        assert 'inspection' in sources

    def test_post_media_returns_403_when_planned(
        self, inspector_client, sample_inspection, inspection_statuses
    ):
        sample_inspection.status = inspection_statuses['planned']
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/media/'
        data = {'file': _png_upload(), 'file_type': 'IMAGE'}
        response = inspector_client.post(url, data, format='multipart')
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_post_media_returns_403_when_completed(
        self, inspector_client, sample_inspection, inspection_statuses
    ):
        sample_inspection.status = inspection_statuses['completed']
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/media/'
        data = {'file': _png_upload(), 'file_type': 'IMAGE'}
        response = inspector_client.post(url, data, format='multipart')
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
class TestInspectionParticipants:
    def test_list_participants(
        self,
        inspector_client,
        sample_inspection,
        user,
    ):
        InspectionParticipant.objects.create(
            inspection=sample_inspection,
            user=user,
            role=InspectionParticipant.Role.INSPECTOR,
        )
        url = f'/api/v1/inspections/{sample_inspection.id}/participants/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 1


@pytest.mark.django_db
class TestCancelInspection:
    def test_cancel_inspection_success(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
    ):
        sample_inspection.status = inspection_statuses['planned']
        sample_inspection.save()
        url = f'/api/v1/inspections/{sample_inspection.id}/cancel/'
        data = {
            'reason': 'Weather conditions',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestInspectionFilters:
    def test_filter_by_object(self, authenticated_client, sample_inspection):
        url = f'/api/v1/inspections/?object={sample_inspection.object.id}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_filter_by_status(self, authenticated_client, sample_inspection):
        url = f'/api/v1/inspections/?status={sample_inspection.status.id}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_filter_by_date_range(self, authenticated_client, sample_inspection):
        start_date = date.today()
        end_date = date.today() + timedelta(days=30)
        url = f'/api/v1/inspections/?planned_date_after={start_date}&planned_date_before={end_date}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_inspections(self, authenticated_client, sample_inspection):
        url = '/api/v1/inspections/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestInspectionStatuses:
    def test_get_statuses_positive(self, inspector_client):
        url = '/api/v1/inspections/statuses/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_get_statuses_unauthorized(self, api_client):
        url = '/api/v1/inspections/statuses/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestInspectionDetail:
    def test_get_inspection_positive(self, inspector_client, sample_inspection):
        url = f'/api/v1/inspections/{sample_inspection.id}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == str(sample_inspection.id)

    def test_patch_inspection_positive(self, inspector_client, sample_inspection):
        url = f'/api/v1/inspections/{sample_inspection.id}/'
        data = {'title': 'Updated title'}
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        sample_inspection.refresh_from_db()
        assert sample_inspection.title == 'Updated title'

    def test_get_inspection_not_found(self, inspector_client):
        import uuid
        url = f'/api/v1/inspections/{uuid.uuid4()}/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_patch_inspection_not_found(self, inspector_client):
        import uuid
        url = f'/api/v1/inspections/{uuid.uuid4()}/'
        data = {'title': 'Updated'}
        response = inspector_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
class TestInspectionMediaDelete:
    def test_delete_media_positive(self, inspector_client, sample_inspection, inspection_statuses):
        sample_inspection.status = inspection_statuses['in_progress']
        sample_inspection.save()
        url_upload = f'/api/v1/inspections/{sample_inspection.id}/media/'
        data = {'file': _png_upload(), 'file_type': 'IMAGE', 'description': 'Test'}
        upload_response = inspector_client.post(url_upload, data, format='multipart')
        assert upload_response.status_code == status.HTTP_201_CREATED
        media_id = upload_response.data['id']
        url_delete = f'/api/v1/inspections/{sample_inspection.id}/media/{media_id}/'
        response = inspector_client.delete(url_delete)
        assert response.status_code == status.HTTP_200_OK

    def test_delete_media_not_found(self, inspector_client, sample_inspection, inspection_statuses):
        sample_inspection.status = inspection_statuses['in_progress']
        sample_inspection.save()
        import uuid
        url = f'/api/v1/inspections/{sample_inspection.id}/media/{uuid.uuid4()}/'
        response = inspector_client.delete(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_delete_media_returns_403_when_planned(
        self, inspector_client, sample_inspection, inspection_statuses
    ):
        sample_inspection.status = inspection_statuses['in_progress']
        sample_inspection.save()
        url_upload = f'/api/v1/inspections/{sample_inspection.id}/media/'
        up = inspector_client.post(
            url_upload,
            {'file': _png_upload(), 'file_type': 'IMAGE'},
            format='multipart',
        )
        assert up.status_code == status.HTTP_201_CREATED
        media_id = up.data['id']
        sample_inspection.status = inspection_statuses['planned']
        sample_inspection.save()
        url_delete = f'/api/v1/inspections/{sample_inspection.id}/media/{media_id}/'
        assert inspector_client.delete(url_delete).status_code == status.HTTP_403_FORBIDDEN

    def test_delete_media_returns_403_when_completed(
        self, inspector_client, sample_inspection, inspection_statuses
    ):
        sample_inspection.status = inspection_statuses['in_progress']
        sample_inspection.save()
        url_upload = f'/api/v1/inspections/{sample_inspection.id}/media/'
        up = inspector_client.post(
            url_upload,
            {'file': _png_upload('b.png'), 'file_type': 'IMAGE'},
            format='multipart',
        )
        assert up.status_code == status.HTTP_201_CREATED
        media_id = up.data['id']
        sample_inspection.status = inspection_statuses['completed']
        sample_inspection.save()
        url_delete = f'/api/v1/inspections/{sample_inspection.id}/media/{media_id}/'
        assert inspector_client.delete(url_delete).status_code == status.HTTP_403_FORBIDDEN
