import pytest
from datetime import date, timedelta
from rest_framework import status

from apps.analytics.models import AnalyticsSnapshot, DashboardWidget


@pytest.mark.django_db
class TestAnalyticsDashboard:
    def test_get_dashboard(self, inspector_client, sample_defect):
        url = '/api/v1/analytics/dashboard/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'total_defects' in response.data
        assert 'status_counts' in response.data

    def test_get_dashboard_with_filters(
        self, inspector_client, sample_object, sample_defect
    ):
        url = f'/api/v1/analytics/dashboard/?object_id={sample_object.id}'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_get_dashboard_with_date_range(self, inspector_client):
        date_from = date.today() - timedelta(days=30)
        date_to = date.today()
        url = f'/api/v1/analytics/dashboard/?date_from={date_from}&date_to={date_to}'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_get_dashboard_unauthorized(self, api_client):
        url = '/api/v1/analytics/dashboard/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestDefectsDynamics:
    def test_get_defects_dynamics(self, inspector_client):
        url = '/api/v1/analytics/defects/dynamics/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'items' in response.data

    def test_get_defects_dynamics_with_period(self, inspector_client):
        url = '/api/v1/analytics/defects/dynamics/?period=month'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestDistribution:
    def test_status_distribution(self, inspector_client):
        url = '/api/v1/analytics/defects/distribution/status/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'items' in response.data

    def test_category_distribution(self, inspector_client):
        url = '/api/v1/analytics/defects/distribution/category/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_criticality_distribution(self, inspector_client):
        url = '/api/v1/analytics/defects/distribution/criticality/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestTopObjects:
    def test_top_problematic_objects(self, inspector_client):
        url = '/api/v1/analytics/objects/top-problematic/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'items' in response.data

    def test_top_objects_with_limit(self, inspector_client):
        url = '/api/v1/analytics/objects/top-problematic/?limit=5'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestContractorEfficiency:
    def test_contractor_efficiency(self, inspector_client):
        url = '/api/v1/analytics/contractors/efficiency/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'items' in response.data


@pytest.mark.django_db
class TestSLA:
    def test_sla_compliance(self, inspector_client):
        url = '/api/v1/analytics/sla/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestUserDashboard:
    def test_get_user_dashboard(self, authenticated_client):
        url = '/api/v1/analytics/user-dashboard/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_update_user_dashboard(self, authenticated_client):
        url = '/api/v1/analytics/user-dashboard/'
        data = {'widgets': [{'code': 'defects_summary', 'position': 0}]}
        response = authenticated_client.patch(url, data, format='json')
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestAnalyticsSnapshots:
    def test_list_snapshots(self, authenticated_client):
        AnalyticsSnapshot.objects.create(
            snapshot_type=AnalyticsSnapshot.SnapshotType.DAILY,
            snapshot_date=date.today(),
            data={'total': 10},
        )
        url = '/api/v1/analytics/snapshots/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        assert len(results) >= 1


@pytest.mark.django_db
class TestDashboardWidgets:
    def test_list_widgets_admin_only(self, admin_client):
        DashboardWidget.objects.create(
            name='Test Widget',
            code='test_widget',
            widget_type=DashboardWidget.WidgetType.COUNTER,
        )
        url = '/api/v1/analytics/widgets/'
        response = admin_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_widgets_forbidden_for_inspector(self, inspector_client):
        url = '/api/v1/analytics/widgets/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
class TestAnalyticsResponseTime:
    def test_response_time_positive(self, inspector_client):
        url = '/api/v1/analytics/response-time/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_response_time_unauthorized(self, api_client):
        url = '/api/v1/analytics/response-time/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestAnalyticsResolutionTime:
    def test_resolution_time_positive(self, inspector_client):
        url = '/api/v1/analytics/resolution-time/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestAnalyticsInspectorWorkload:
    def test_inspector_workload_positive(self, inspector_client):
        url = '/api/v1/analytics/inspectors/workload/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestAnalyticsTrends:
    def test_trends_positive(self, inspector_client):
        url = '/api/v1/analytics/trends/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
