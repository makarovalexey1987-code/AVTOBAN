import pytest
from rest_framework import status


@pytest.mark.django_db
class TestHealthEndpoint:
    def test_health_returns_200_ok(self, api_client):
        url = '/api/health/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.json()['status'] == 'ok'
