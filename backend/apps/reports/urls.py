from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    ReportTypeViewSet,
    ReportTemplateViewSet,
    ReportViewSet,
    ActTypeViewSet,
    ActViewSet,
)

router = DefaultRouter()
router.register(r'report-types', ReportTypeViewSet, basename='report-type')
router.register(r'report-templates', ReportTemplateViewSet, basename='report-template')
router.register(r'reports', ReportViewSet, basename='report')
router.register(r'act-types', ActTypeViewSet, basename='act-type')
router.register(r'acts', ActViewSet, basename='act')

urlpatterns = [
    path('', include(router.urls)),
]
