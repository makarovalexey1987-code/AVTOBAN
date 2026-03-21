from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    NotificationChannelViewSet,
    NotificationTemplateViewSet,
    NotificationTypeViewSet,
    NotificationViewSet,
    EscalationRuleViewSet,
    ReminderViewSet,
    RoutingRuleViewSet,
    DefectRouteView,
)

router = DefaultRouter()
router.register(r'channels', NotificationChannelViewSet, basename='notification-channel')
router.register(r'templates', NotificationTemplateViewSet, basename='notification-template')
router.register(r'types', NotificationTypeViewSet, basename='notification-type')
router.register(r'escalation-rules', EscalationRuleViewSet, basename='escalation-rule')
router.register(r'reminders', ReminderViewSet, basename='reminder')
router.register(r'routing-rules', RoutingRuleViewSet, basename='routing-rule')
router.register(r'', NotificationViewSet, basename='notification')

# Явные маршруты для list-actions до роутера: иначе detail-маршрут /<pk>/
# перехватывает запросы типа /unread-count/ и вызывает 500.
notification_list_actions = [
    path('unread-count/', NotificationViewSet.as_view({'get': 'unread_count'})),
    path('settings/', NotificationViewSet.as_view({'get': 'notification_settings', 'patch': 'notification_settings'})),
    path('history/', NotificationViewSet.as_view({'get': 'history'})),
    path('read-all/', NotificationViewSet.as_view({'post': 'read_all'})),
]

urlpatterns = [
    path('defects/<uuid:defect_id>/route/', DefectRouteView.as_view(), name='defect-route'),
    *notification_list_actions,
    path('', include(router.urls)),
]
