from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import InspectionStatusViewSet, InspectionViewSet

router = DefaultRouter()
router.register(r'statuses', InspectionStatusViewSet, basename='inspection-status')
router.register(r'', InspectionViewSet, basename='inspection')

urlpatterns = [
    path('', include(router.urls)),
]
