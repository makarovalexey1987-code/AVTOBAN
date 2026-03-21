import pytest
from rest_framework import status


@pytest.mark.django_db
class TestContractorDashboard:
    def test_dashboard_200_for_contractor_with_contractor_id(
        self, contractor_client_with_contractor
    ):
        url = '/api/v1/contractor/dashboard/'
        response = contractor_client_with_contractor.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_dashboard_403_for_inspector(self, inspector_client):
        url = '/api/v1/contractor/dashboard/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_dashboard_403_for_contractor_without_contractor_id(
        self, contractor_client
    ):
        url = '/api/v1/contractor/dashboard/'
        response = contractor_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_dashboard_401_unauthorized(self, api_client):
        url = '/api/v1/contractor/dashboard/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
