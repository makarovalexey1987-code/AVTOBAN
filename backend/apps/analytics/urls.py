from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DashboardWidgetViewSet, AnalyticsSnapshotViewSet, AnalyticsViewSet

router = DefaultRouter()
router.register(r'widgets', DashboardWidgetViewSet, basename='widgets')
router.register(r'snapshots', AnalyticsSnapshotViewSet, basename='snapshots')
router.register(r'', AnalyticsViewSet, basename='analytics')

urlpatterns = [
    path('', include(router.urls)),
]
