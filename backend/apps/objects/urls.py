from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import ObjectTypeViewSet, ContractorViewSet, ObjectViewSet

router = DefaultRouter()
router.register(r'types', ObjectTypeViewSet, basename='object-type')
router.register(r'contractors', ContractorViewSet, basename='contractor')
router.register(r'', ObjectViewSet, basename='object')

urlpatterns = [
    path('', include(router.urls)),
]
