from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    DefectCategoryViewSet,
    DefectCriticalityViewSet,
    DefectStatusViewSet,
    StatusTransitionViewSet,
    DefectTemplateViewSet,
    DefectViewSet,
    DefectGroupViewSet,
)

router = DefaultRouter()
router.register(r'categories', DefectCategoryViewSet, basename='defect-category')
router.register(r'criticalities', DefectCriticalityViewSet, basename='defect-criticality')
router.register(r'statuses', DefectStatusViewSet, basename='defect-status')
router.register(r'transitions', StatusTransitionViewSet, basename='status-transition')
router.register(r'templates', DefectTemplateViewSet, basename='defect-template')
router.register(r'groups', DefectGroupViewSet, basename='defect-group')
router.register(r'', DefectViewSet, basename='defect')

urlpatterns = [
    path('', include(router.urls)),
]
