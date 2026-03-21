import pytest
from django.urls import reverse
from rest_framework import status

from apps.users.models import Role, UserRole, UserObjectAccess
from .factories import UserFactory, RoleFactory


@pytest.mark.django_db
class TestUserRegistration:
    def test_user_registration_success(self, api_client, admin_client):
        url = '/api/v1/users/'
        data = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'securepassword123',
            'password_confirm': 'securepassword123',
            'first_name': 'New',
            'last_name': 'User',
        }
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['email'] == 'newuser@example.com'
        assert response.data['username'] == 'newuser'

    def test_user_registration_duplicate_email(self, admin_client, user):
        url = '/api/v1/users/'
        data = {
            'username': 'anotheruser',
            'email': user.email,
            'password': 'securepassword123',
        }
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_user_registration_invalid_email(self, admin_client):
        url = '/api/v1/users/'
        data = {
            'username': 'newuser',
            'email': 'invalid-email',
            'password': 'securepassword123',
        }
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_user_registration_unauthorized(self, api_client):
        url = '/api/v1/users/'
        data = {
            'username': 'newuser',
            'email': 'newuser@example.com',
            'password': 'securepassword123',
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestUserLogin:
    def test_user_login_success(self, api_client, user):
        url = '/api/v1/auth/login/'
        data = {
            'email': user.email,
            'password': 'testpassword123',
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert 'user' in response.data
        assert response.data['user']['email'] == user.email
        assert 'access_token' in response.cookies or 'message' in response.data

    def test_user_login_invalid_password(self, api_client, user):
        url = '/api/v1/auth/login/'
        data = {
            'email': user.email,
            'password': 'wrongpassword',
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_user_login_nonexistent_email(self, api_client):
        url = '/api/v1/auth/login/'
        data = {
            'email': 'nonexistent@example.com',
            'password': 'somepassword',
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_user_login_inactive_user(self, api_client, user):
        user.is_active = False
        user.save()
        url = '/api/v1/auth/login/'
        data = {
            'email': user.email,
            'password': 'testpassword123',
        }
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
class TestUserLogout:
    def test_user_logout_success(self, authenticated_client):
        url = '/api/v1/auth/logout/'
        response = authenticated_client.post(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'message' in response.data

    def test_user_logout_unauthorized(self, api_client):
        url = '/api/v1/auth/logout/'
        response = api_client.post(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestTokenRefresh:
    def test_token_refresh_success(self, api_client, user, tokens):
        api_client.cookies['refresh_token'] = tokens['refresh']
        url = '/api/v1/auth/refresh/'
        response = api_client.post(url)
        assert response.status_code == status.HTTP_200_OK

    def test_token_refresh_no_token(self, api_client):
        url = '/api/v1/auth/refresh/'
        response = api_client.post(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_token_refresh_invalid_token(self, api_client):
        api_client.cookies['refresh_token'] = 'invalid_token'
        url = '/api/v1/auth/refresh/'
        response = api_client.post(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestGetCurrentUser:
    def test_get_current_user_success(self, authenticated_client, user):
        url = '/api/v1/auth/me/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['email'] == user.email
        assert response.data['username'] == user.username

    def test_get_current_user_unauthorized(self, api_client):
        url = '/api/v1/auth/me/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_update_current_user(self, authenticated_client, user):
        url = '/api/v1/auth/me/'
        data = {
            'first_name': 'Updated',
            'last_name': 'Name',
        }
        response = authenticated_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert response.data['first_name'] == 'Updated'
        assert response.data['last_name'] == 'Name'


@pytest.mark.django_db
class TestAssignRole:
    def test_assign_role_success(self, admin_client, user, sample_role):
        url = f'/api/v1/users/{user.id}/roles/'
        data = {'role_id': sample_role.id}
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK
        assert UserRole.objects.filter(user=user, role=sample_role).exists()

    def test_assign_role_user_not_found(self, admin_client, sample_role):
        url = '/api/v1/users/99999/roles/'
        data = {'role_id': sample_role.id}
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_assign_role_unauthorized(self, authenticated_client, user, sample_role):
        url = f'/api/v1/users/{user.id}/roles/'
        data = {'role_id': sample_role.id}
        response = authenticated_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_assign_duplicate_role(self, admin_client, user, sample_role):
        UserRole.objects.create(user=user, role=sample_role)
        url = f'/api/v1/users/{user.id}/roles/'
        data = {'role_id': sample_role.id}
        response = admin_client.post(url, data, format='json')
        assert response.status_code in [status.HTTP_200_OK, status.HTTP_400_BAD_REQUEST]


@pytest.mark.django_db
class TestRevokeRole:
    def test_revoke_role_success(self, admin_client, user, sample_role):
        UserRole.objects.create(user=user, role=sample_role)
        url = f'/api/v1/users/{user.id}/roles/{sample_role.id}/'
        response = admin_client.delete(url)
        assert response.status_code == status.HTTP_200_OK
        assert not UserRole.objects.filter(user=user, role=sample_role).exists()

    def test_revoke_role_not_assigned(self, admin_client, user, sample_role):
        url = f'/api/v1/users/{user.id}/roles/{sample_role.id}/'
        response = admin_client.delete(url)
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_revoke_role_user_not_found(self, admin_client, sample_role):
        url = f'/api/v1/users/99999/roles/{sample_role.id}/'
        response = admin_client.delete(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_revoke_role_unauthorized(self, authenticated_client, user, sample_role):
        UserRole.objects.create(user=user, role=sample_role)
        url = f'/api/v1/users/{user.id}/roles/{sample_role.id}/'
        response = authenticated_client.delete(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
class TestPermissions:
    def test_admin_can_list_users(self, admin_client):
        url = '/api/v1/users/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_regular_user_cannot_list_users(self, authenticated_client):
        url = '/api/v1/users/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_admin_can_delete_user(self, admin_client, user):
        url = f'/api/v1/users/{user.id}/'
        response = admin_client.delete(url)
        assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_regular_user_cannot_delete_user(self, authenticated_client, admin_user):
        url = f'/api/v1/users/{admin_user.id}/'
        response = authenticated_client.delete(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_admin_can_grant_object_access(self, admin_client, user, sample_object):
        url = f'/api/v1/users/{user.id}/object-access/'
        data = {
            'object_id': sample_object.id,
            'access_type': UserObjectAccess.AccessType.VIEW,
        }
        response = admin_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK

    def test_user_roles_are_returned(self, admin_client, inspector_user):
        url = f'/api/v1/users/{inspector_user.id}/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'user_roles' in response.data or 'roles' in str(response.data)
