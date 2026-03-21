from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    AuditLogViewSet,
    ImportViewSet,
    ExportViewSet,
    UserAdminViewSet,
    SystemSettingViewSet,
    DeadlineConfigViewSet,
    DictionaryViewSet,
    RoleViewSet,
)

router = DefaultRouter()
router.register(r'audit', AuditLogViewSet, basename='audit')
router.register(r'import', ImportViewSet, basename='import')
router.register(r'export', ExportViewSet, basename='export')
router.register(r'users', UserAdminViewSet, basename='admin-users')
router.register(r'settings', SystemSettingViewSet, basename='settings')
router.register(r'deadlines', DeadlineConfigViewSet, basename='deadlines')
router.register(r'roles', RoleViewSet, basename='roles')

urlpatterns = [
    path('', include(router.urls)),
    
    path(
        'dictionaries/<str:dictionary_type>/',
        DictionaryViewSet.as_view({
            'get': 'list',
            'post': 'create',
        }),
        name='dictionary-list'
    ),
    path(
        'dictionaries/<str:dictionary_type>/<str:pk>/',
        DictionaryViewSet.as_view({
            'get': 'retrieve',
            'put': 'update',
            'patch': 'update',
            'delete': 'destroy',
        }),
        name='dictionary-detail'
    ),
]
