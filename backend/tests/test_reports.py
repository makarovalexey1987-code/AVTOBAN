import pytest
from datetime import date, timedelta
from django.utils import timezone
from rest_framework import status

from apps.reports.models import Report, ReportType, ActType
from .factories import (
    ReportTypeFactory,
    ReportTemplateFactory,
    ReportFactory,
    ActTypeFactory,
)


@pytest.mark.django_db
class TestReportTypes:
    def test_list_report_types(self, authenticated_client):
        ReportTypeFactory.create_batch(2)
        url = '/api/v1/reports/report-types/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 2

    def test_list_report_types_unauthorized(self, api_client):
        url = '/api/v1/reports/report-types/'
        response = api_client.get(url)
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestReportTemplates:
    def test_list_report_templates(self, authenticated_client):
        report_type = ReportTypeFactory()
        ReportTemplateFactory.create_batch(2, report_type=report_type)
        url = '/api/v1/reports/report-templates/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 2

    def test_filter_templates_by_report_type(self, authenticated_client):
        ReportTypeFactory.create_batch(2)
        url = '/api/v1/reports/report-templates/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestGenerateDefectsReport:
    def test_generate_defects_report_csv(self, inspector_client, sample_defect):
        url = '/api/v1/reports/reports/defects/'
        data = {'format': 'csv'}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert 'code' in response.data
        assert 'status' in response.data

    def test_generate_defects_report_with_filters(
        self, inspector_client, sample_object, sample_defect
    ):
        url = '/api/v1/reports/reports/defects/'
        data = {
            'format': 'csv',
            'object_id': sample_object.id,
            'date_from': str(date.today() - timedelta(days=30)),
            'date_to': str(date.today()),
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED

    def test_generate_defects_report_unauthorized(self, api_client):
        url = '/api/v1/reports/reports/defects/'
        data = {'format': 'csv'}
        response = api_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestGenerateSummaryReport:
    def test_generate_summary_report(self, inspector_client):
        url = '/api/v1/reports/reports/summary/'
        data = {'format': 'csv'}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
class TestGenerateObjectReport:
    def test_generate_object_report(
        self, inspector_client, sample_object, sample_defect
    ):
        url = '/api/v1/reports/reports/objects/'
        data = {
            'object_id': sample_object.id,
            'format': 'csv',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED

    def test_generate_object_report_invalid_object(self, inspector_client):
        url = '/api/v1/reports/reports/objects/'
        data = {
            'object_id': 999999,
            'format': 'csv',
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
class TestGenerateOverdueReport:
    def test_generate_overdue_report(self, inspector_client):
        url = '/api/v1/reports/reports/overdue/'
        data = {'format': 'csv'}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
class TestGenerateContractorReport:
    def test_generate_contractor_report(
        self, inspector_client, sample_contractor, sample_defect
    ):
        url = '/api/v1/reports/reports/contractors/'
        data = {
            'format': 'csv',
            'contractor_id': str(sample_contractor.id),
        }
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED


@pytest.mark.django_db
class TestListReports:
    def test_list_report_types(self, authenticated_client):
        url = '/api/v1/reports/report-types/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_user_reports(
        self, inspector_client, inspector_user
    ):
        report_type = ReportTypeFactory()
        ReportFactory.create_batch(
            2,
            report_type=report_type,
            created_by=inspector_user,
        )
        url = '/api/v1/reports/reports/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        results = response.data.get('results', response.data)
        assert isinstance(results, list)


@pytest.mark.django_db
class TestReportStatus:
    def test_get_report_status(
        self, inspector_client, inspector_user
    ):
        report_type = ReportTypeFactory()
        report = ReportFactory(
            report_type=report_type,
            created_by=inspector_user,
        )
        url = f'/api/v1/reports/reports/{report.id}/status/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert 'status' in response.data

    def test_get_report_status_not_found(self, inspector_client):
        import uuid
        url = f'/api/v1/reports/reports/{uuid.uuid4()}/status/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
class TestReportDownload:
    def test_download_report_not_found(self, inspector_client):
        import uuid
        url = f'/api/v1/reports/reports/{uuid.uuid4()}/download/'
        response = inspector_client.get(url)
        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
class TestActTypes:
    def test_list_act_types(self, authenticated_client):
        url = '/api/v1/acts/act-types/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestActs:
    def test_list_acts(self, authenticated_client):
        url = '/api/v1/acts/acts/'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK

    def test_list_acts_filter_by_type(self, authenticated_client):
        ActTypeFactory(code=ActType.Code.INSPECTION_ACT)
        url = '/api/v1/acts/acts/?act_type=INSPECTION_ACT'
        response = authenticated_client.get(url)
        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
class TestGenerateInspectionAct:
    def test_generate_inspection_act(
        self,
        inspector_client,
        sample_inspection,
        inspection_statuses,
    ):
        sample_inspection.status = inspection_statuses['completed']
        sample_inspection.actual_start = timezone.now() - timedelta(hours=2)
        sample_inspection.actual_end = timezone.now()
        sample_inspection.result_summary = 'Completed'
        sample_inspection.save()

        url = '/api/v1/acts/acts/inspection/'
        data = {'inspection_id': str(sample_inspection.id)}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert 'act_number' in response.data

    def test_generate_inspection_act_not_found(self, inspector_client):
        import uuid
        url = '/api/v1/acts/acts/inspection/'
        data = {'inspection_id': str(uuid.uuid4())}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
class TestGenerateResolutionAct:
    def test_generate_resolution_act(
        self,
        inspector_client,
        sample_defect,
        defect_statuses,
    ):
        sample_defect.status = defect_statuses['closed']
        sample_defect.save()

        url = '/api/v1/acts/acts/resolution/'
        data = {'defect_id': str(sample_defect.id)}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_201_CREATED
        assert 'act_number' in response.data

    def test_generate_resolution_act_not_found(self, inspector_client):
        import uuid
        url = '/api/v1/acts/acts/resolution/'
        data = {'defect_id': str(uuid.uuid4())}
        response = inspector_client.post(url, data, format='json')
        assert response.status_code == status.HTTP_404_NOT_FOUND
