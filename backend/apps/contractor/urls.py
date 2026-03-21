from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import ContractorDashboardViewSet

router = DefaultRouter()
router.register(r'', ContractorDashboardViewSet, basename='contractor')

urlpatterns = [
    path('', include(router.urls)),
]
