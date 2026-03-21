import pytest
from django.utils import timezone
from rest_framework import status

from apps.notifications.models import (
    Notification,
    UserNotificationSettings,
    RoutingRule,
)
from .factories import NotificationFactory


@pytest.mark.django_db
class TestSendNotification:
    def test_list_notifications(self, authenticated_client, user, notification_type, notification_channel):
        NotificationFactory.create_batch(
            3,
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
        )
        url = '/api/v1/notifications/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        assert len(results) >= 3

    def test_get_notification_detail(self, authenticated_client, user, notification_type, notification_channel):
        notification = NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
        )
        url = f'/api/v1/notifications/{notification.id}/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['id'] == notification.id

    def test_notifications_filtered_by_user(
        self,
        authenticated_client,
        user,
        admin_user,
        notification_type,
        notification_channel,
    ):
        NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
        )
        NotificationFactory(
            recipient=admin_user,
            notification_type=notification_type,
            channel=notification_channel,
        )
        url = '/api/v1/notifications/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        for notif in results:
            assert notif['recipient'] == user.id


@pytest.mark.django_db
class TestMarkAsRead:
    def test_mark_as_read_success(self, authenticated_client, user, notification_type, notification_channel):
        notification = NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=False,
        )
        url = f'/api/v1/notifications/{notification.id}/read/'
        response = authenticated_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        notification.refresh_from_db()
        assert notification.is_read is True
        assert notification.read_at is not None

    def test_mark_as_read_already_read(self, authenticated_client, user, notification_type, notification_channel):
        notification = NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=True,
            read_at=timezone.now(),
        )
        url = f'/api/v1/notifications/{notification.id}/read/'
        response = authenticated_client.post(url)
        assert response.status_code == status.HTTP_200_OK

    def test_mark_as_read_other_user_notification(
        self,
        authenticated_client,
        admin_user,
        notification_type,
        notification_channel,
    ):
        notification = NotificationFactory(
            recipient=admin_user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=False,
        )
        url = f'/api/v1/notifications/{notification.id}/read/'
        response = authenticated_client.post(url)
        assert response.status_code in [status.HTTP_403_FORBIDDEN, status.HTTP_404_NOT_FOUND]


@pytest.mark.django_db
class TestMarkAllAsRead:
    def test_mark_all_as_read_success(self, authenticated_client, user, notification_type, notification_channel):
        NotificationFactory.create_batch(
            5,
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=False,
        )
        url = '/api/v1/notifications/read-all/'
        response = authenticated_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] >= 5
        unread_count = Notification.objects.filter(recipient=user, is_read=False).count()
        assert unread_count == 0

    def test_mark_all_as_read_no_unread(self, authenticated_client, user, notification_type, notification_channel):
        NotificationFactory.create_batch(
            3,
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=True,
        )
        url = '/api/v1/notifications/read-all/'
        response = authenticated_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 0


@pytest.mark.django_db
class TestNotificationSettings:
    def test_get_notification_settings(self, authenticated_client, user):
        url = '/api/v1/notifications/settings/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'email_enabled' in response.data
        assert 'in_app_enabled' in response.data

    def test_update_notification_settings(self, authenticated_client, user):
        url = '/api/v1/notifications/settings/'
        data = {
            'email_enabled': False,
            'in_app_enabled': True,
            'email_digest': 'DAILY',
        }
        response = authenticated_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['email_enabled'] is False
        assert response.data['email_digest'] == 'DAILY'

    def test_update_quiet_hours(self, authenticated_client, user):
        url = '/api/v1/notifications/settings/'
        data = {
            'quiet_hours_start': '22:00:00',
            'quiet_hours_end': '08:00:00',
        }
        response = authenticated_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK

    def test_settings_created_on_first_access(self, authenticated_client, user):
        UserNotificationSettings.objects.filter(user=user).delete()
        url = '/api/v1/notifications/settings/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert UserNotificationSettings.objects.filter(user=user).exists()


@pytest.mark.django_db
class TestRoutingService:
    def test_get_defect_route(self, authenticated_client, sample_defect):
        url = f'/api/v1/notifications/defects/{sample_defect.id}/route/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_get_defect_route_not_found(self, authenticated_client):
        import uuid
        url = f'/api/v1/notifications/defects/{uuid.uuid4()}/route/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_set_defect_route(self, admin_client, sample_defect, user):
        url = f'/api/v1/notifications/defects/{sample_defect.id}/route/'
        data = {
            'assignee_id': user.id,
        }
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestUnreadCount:
    def test_get_unread_count(self, authenticated_client, user, notification_type, notification_channel):
        NotificationFactory.create_batch(
            5,
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=False,
        )
        NotificationFactory.create_batch(
            3,
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=True,
        )
        url = '/api/v1/notifications/unread-count/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['count'] == 5


@pytest.mark.django_db
class TestNotificationHistory:
    def test_get_notification_history(self, authenticated_client, user, notification_type, notification_channel):
        NotificationFactory.create_batch(
            10,
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
        )
        url = '/api/v1/notifications/history/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestDeliveryAttempts:
    def test_get_delivery_attempts(self, authenticated_client, user, notification_type, notification_channel):
        notification = NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
        )
        url = f'/api/v1/notifications/{notification.id}/delivery_attempts/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert isinstance(response.data, list)


@pytest.mark.django_db
class TestRetryDelivery:
    def test_retry_delivery(self, authenticated_client, user, notification_type, notification_channel):
        notification = NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_sent=False,
        )
        url = f'/api/v1/notifications/{notification.id}/retry/'
        response = authenticated_client.post(url)
        assert response.status_code in [status.HTTP_200_OK, status.HTTP_400_BAD_REQUEST]

    def test_retry_delivery_other_user(
        self,
        authenticated_client,
        admin_user,
        notification_type,
        notification_channel,
    ):
        notification = NotificationFactory(
            recipient=admin_user,
            notification_type=notification_type,
            channel=notification_channel,
            is_sent=False,
        )
        url = f'/api/v1/notifications/{notification.id}/retry/'
        response = authenticated_client.post(url)
        assert response.status_code in [status.HTTP_403_FORBIDDEN, status.HTTP_404_NOT_FOUND]


@pytest.mark.django_db
class TestNotificationFilters:
    def test_filter_by_read_status(self, authenticated_client, user, notification_type, notification_channel):
        NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=True,
        )
        NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
            is_read=False,
        )
        url = '/api/v1/notifications/?is_read=false'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_filter_by_channel(self, authenticated_client, user, notification_type, notification_channel):
        NotificationFactory(
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
        )
        url = f'/api/v1/notifications/?channel={notification_channel.id}'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_ordering_by_created_at(self, authenticated_client, user, notification_type, notification_channel):
        NotificationFactory.create_batch(
            5,
            recipient=user,
            notification_type=notification_type,
            channel=notification_channel,
        )
        url = '/api/v1/notifications/?ordering=-created_at'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
