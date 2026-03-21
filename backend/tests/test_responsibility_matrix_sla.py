"""
Тесты автопривязки подрядчика по матрице ответственности и SLA для гарантийного контура.
"""
import pytest
from datetime import date, timedelta

from apps.defects.models import Defect, DefectCriticality
from apps.defects.services import DefectService
from apps.objects.models import Object, ObjectContractor, Contractor
from apps.adminpanel.models import DeadlineConfig
from .factories import (
    ObjectFactory,
    ContractorFactory,
    ObjectContractorFactory,
    DefectCategoryFactory,
    DefectCriticalityFactory,
    DefectStatusFactory,
    DefectFactory,
)


@pytest.mark.django_db
class TestContractorAutoAssignment:
    """Тесты автопривязки подрядчика при создании дефекта."""

    def test_auto_assign_contractor_by_work_type(
        self,
        sample_object,
        sample_contractor,
        sample_category,
        sample_criticality,
        draft_status,
        inspector_user,
    ):
        """Подрядчик автоматически назначается при совпадении work_type в матрице."""
        sample_category.work_type = 'Дорожное полотно'
        sample_category.save()

        ObjectContractorFactory(
            object=sample_object,
            contractor=sample_contractor,
            work_type='Дорожное полотно',
            road_zone='',
            is_active=True,
        )

        service = DefectService()
        defect = service.create(
            {
                'object': sample_object,
                'category': sample_category,
                'criticality': sample_criticality,
                'title': 'Тест',
                'description': 'Описание',
                'location': '',
                'detected_at': date.today(),
            },
            inspector_user,
        )

        assert defect.assigned_contractor_id == sample_contractor.id

    def test_manual_contractor_overrides_auto_assignment(
        self,
        sample_object,
        sample_contractor,
        other_contractor,
        sample_category,
        sample_criticality,
        draft_status,
        inspector_user,
    ):
        """Ручной выбор подрядчика имеет приоритет над автопривязкой."""
        sample_category.work_type = 'Дорожное полотно'
        sample_category.save()

        ObjectContractorFactory(
            object=sample_object,
            contractor=sample_contractor,
            work_type='Дорожное полотно',
            road_zone='',
            is_active=True,
        )

        service = DefectService()
        defect = service.create(
            {
                'object': sample_object,
                'category': sample_category,
                'criticality': sample_criticality,
                'title': 'Тест',
                'description': 'Описание',
                'location': '',
                'detected_at': date.today(),
                'assigned_contractor': other_contractor,
            },
            inspector_user,
        )

        assert defect.assigned_contractor_id == other_contractor.id

    def test_no_auto_assignment_when_no_matrix_match(
        self,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
        inspector_user,
    ):
        """Без совпадения в матрице подрядчик не назначается."""
        sample_category.work_type = 'Несуществующий тип'
        sample_category.save()

        service = DefectService()
        defect = service.create(
            {
                'object': sample_object,
                'category': sample_category,
                'criticality': sample_criticality,
                'title': 'Тест',
                'description': 'Описание',
                'location': '',
                'detected_at': date.today(),
            },
            inspector_user,
        )

        assert defect.assigned_contractor_id is None

    def test_auto_assign_by_road_zone(
        self,
        sample_object,
        sample_contractor,
        sample_category,
        sample_criticality,
        draft_status,
        inspector_user,
    ):
        """При совпадении road_zone выбирается подрядчик для конкретной зоны."""
        sample_category.work_type = 'Дорожное полотно'
        sample_category.save()

        ObjectContractorFactory(
            object=sample_object,
            contractor=sample_contractor,
            work_type='Дорожное полотно',
            road_zone='Км 1-5',
            is_active=True,
        )

        service = DefectService()
        defect = service.create(
            {
                'object': sample_object,
                'category': sample_category,
                'criticality': sample_criticality,
                'title': 'Тест',
                'description': 'Описание',
                'location': 'Км 1-5',
                'detected_at': date.today(),
            },
            inspector_user,
        )

        assert defect.assigned_contractor_id == sample_contractor.id

    def test_fallback_to_empty_road_zone(
        self,
        sample_object,
        sample_contractor,
        sample_category,
        sample_criticality,
        draft_status,
        inspector_user,
    ):
        """При отсутствии точной зоны используется fallback на пустую зону."""
        sample_category.work_type = 'Дорожное полотно'
        sample_category.save()

        ObjectContractorFactory(
            object=sample_object,
            contractor=sample_contractor,
            work_type='Дорожное полотно',
            road_zone='',
            is_active=True,
        )

        service = DefectService()
        defect = service.create(
            {
                'object': sample_object,
                'category': sample_category,
                'criticality': sample_criticality,
                'title': 'Тест',
                'description': 'Описание',
                'location': 'Км 10-15',
                'detected_at': date.today(),
            },
            inspector_user,
        )

        assert defect.assigned_contractor_id == sample_contractor.id


@pytest.mark.django_db
class TestWarrantySLA:
    """Тесты SLA для гарантийного контура."""

    def test_warranty_sla_uses_specific_days(
        self,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
        inspector_user,
    ):
        """Для гарантийных дефектов используются warranty_response_days и warranty_resolution_days."""
        sample_object.warranty_start_date = date.today() - timedelta(days=30)
        sample_object.warranty_end_date = date.today() + timedelta(days=335)
        sample_object.save()

        sample_criticality.response_days = 5
        sample_criticality.resolution_days = 20
        sample_criticality.save()

        DeadlineConfig.objects.update_or_create(
            criticality=sample_criticality,
            defaults={
                'response_days': 5,
                'resolution_days': 20,
                'warranty_response_days': 2,
                'warranty_resolution_days': 7,
                'reminder_days_before': [3, 1],
                'escalation_days_after': 1,
            },
        )

        service = DefectService()
        defect = service.create(
            {
                'object': sample_object,
                'category': sample_category,
                'criticality': sample_criticality,
                'title': 'Гарантийный дефект',
                'description': 'Описание',
                'location': '',
                'detected_at': date.today(),
            },
            inspector_user,
        )

        assert defect.response_deadline == date.today() + timedelta(days=2)
        assert defect.resolution_deadline == date.today() + timedelta(days=7)

    def test_non_warranty_uses_standard_sla(
        self,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
        inspector_user,
    ):
        """Вне гарантийного периода используются стандартные сроки."""
        sample_object.warranty_start_date = date.today() - timedelta(days=400)
        sample_object.warranty_end_date = date.today() - timedelta(days=50)
        sample_object.save()

        sample_criticality.response_days = 5
        sample_criticality.resolution_days = 20
        sample_criticality.save()

        DeadlineConfig.objects.update_or_create(
            criticality=sample_criticality,
            defaults={
                'response_days': 5,
                'resolution_days': 20,
                'warranty_response_days': 2,
                'warranty_resolution_days': 7,
                'reminder_days_before': [3, 1],
                'escalation_days_after': 1,
            },
        )

        service = DefectService()
        defect = service.create(
            {
                'object': sample_object,
                'category': sample_category,
                'criticality': sample_criticality,
                'title': 'Негарантийный дефект',
                'description': 'Описание',
                'location': '',
                'detected_at': date.today(),
            },
            inspector_user,
        )

        assert defect.response_deadline == date.today() + timedelta(days=5)
        assert defect.resolution_deadline == date.today() + timedelta(days=20)

    def test_warranty_sla_without_config_uses_criticality(
        self,
        sample_object,
        sample_category,
        sample_criticality,
        draft_status,
        inspector_user,
    ):
        """Без DeadlineConfig для гарантии используются сроки из критичности."""
        sample_object.warranty_start_date = date.today() - timedelta(days=30)
        sample_object.warranty_end_date = date.today() + timedelta(days=335)
        sample_object.save()

        sample_criticality.response_days = 3
        sample_criticality.resolution_days = 14
        sample_criticality.save()

        service = DefectService()
        defect = service.create(
            {
                'object': sample_object,
                'category': sample_category,
                'criticality': sample_criticality,
                'title': 'Гарантийный дефект',
                'description': 'Описание',
                'location': '',
                'detected_at': date.today(),
            },
            inspector_user,
        )

        assert defect.response_deadline == date.today() + timedelta(days=3)
        assert defect.resolution_deadline == date.today() + timedelta(days=14)


@pytest.fixture
def other_contractor(db):
    return ContractorFactory(
        name='Другой подрядчик',
        inn='123456789012',
    )
