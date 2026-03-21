from rest_framework import viewsets, status, views
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter

from .models import (
    NotificationChannel,
    NotificationTemplate,
    NotificationType,
    Notification,
    DeliveryAttempt,
    EscalationRule,
    Reminder,
    RoutingRule,
    UserNotificationSettings,
)
from .serializers import (
    NotificationChannelSerializer,
    NotificationTemplateSerializer,
    NotificationTypeSerializer,
    NotificationSerializer,
    NotificationListSerializer,
    DeliveryAttemptSerializer,
    EscalationRuleSerializer,
    ReminderSerializer,
    ReminderCreateSerializer,
    RoutingRuleSerializer,
    UserNotificationSettingsSerializer,
    UserNotificationSettingsUpdateSerializer,
    DefectRouteSerializer,
    DefectRouteSetSerializer,
    UnreadCountSerializer,
)
from .filters import (
    NotificationFilter,
    NotificationChannelFilter,
    NotificationTypeFilter,
    EscalationRuleFilter,
    RoutingRuleFilter,
    ReminderFilter,
)
from .services import NotificationService, RoutingService, ReminderService
from .repositories import (
    NotificationRepository,
    UserNotificationSettingsRepository,
    DeliveryAttemptRepository,
)


class NotificationChannelViewSet(viewsets.ModelViewSet):
    queryset = NotificationChannel.objects.all()
    serializer_class = NotificationChannelSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = NotificationChannelFilter
    ordering_fields = ['name', 'id']
    ordering = ['name']


class NotificationTemplateViewSet(viewsets.ModelViewSet):
    queryset = NotificationTemplate.objects.select_related('channel').all()
    serializer_class = NotificationTemplateSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    ordering_fields = ['name', 'code', 'created_at']
    ordering = ['name']


class NotificationTypeViewSet(viewsets.ModelViewSet):
    queryset = NotificationType.objects.select_related('template', 'template__channel').all()
    serializer_class = NotificationTypeSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = NotificationTypeFilter
    ordering_fields = ['name', 'code']
    ordering = ['name']


class NotificationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = NotificationFilter
    ordering_fields = ['created_at', 'is_read']
    ordering = ['-created_at']
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_queryset(self):
        return Notification.objects.filter(
            recipient=self.request.user
        ).select_related(
            'notification_type', 'channel', 'recipient'
        )

    def get_serializer_class(self):
        if self.action == 'list':
            return NotificationListSerializer
        if self.action == 'notification_settings':
            if self.request.method == 'PATCH':
                return UserNotificationSettingsUpdateSerializer
            return UserNotificationSettingsSerializer
        if self.action == 'unread_count':
            return UnreadCountSerializer
        return NotificationSerializer

    def get_service(self):
        return NotificationService()

    @action(detail=True, methods=['post'])
    def read(self, request, pk=None):
        notification = self.get_object()
        service = self.get_service()

        try:
            service.mark_as_read(notification, request.user)
            return Response({'status': 'marked_as_read'})
        except PermissionError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_403_FORBIDDEN
            )

    @action(detail=False, methods=['post'], url_path='read-all')
    def read_all(self, request):
        service = self.get_service()
        count = service.mark_all_as_read(request.user)
        return Response({'status': 'marked_as_read', 'count': count})

    @action(detail=True, methods=['post'])
    def retry(self, request, pk=None):
        notification = self.get_object()

        if notification.recipient != request.user:
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )

        service = self.get_service()
        success = service.retry_delivery(notification)

        if success:
            return Response({'status': 'retry_successful'})
        return Response(
            {'error': 'Retry failed or max attempts reached'},
            status=status.HTTP_400_BAD_REQUEST
        )

    @action(detail=False, methods=['get', 'patch'], url_path='settings')
    def notification_settings(self, request):
        settings_repo = UserNotificationSettingsRepository()

        if request.method == 'GET':
            user_settings = settings_repo.get_or_create(request.user)
            serializer = UserNotificationSettingsSerializer(user_settings)
            return Response(serializer.data)

        serializer = UserNotificationSettingsUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        user_settings = settings_repo.get_or_create(request.user)
        settings_repo.update(user_settings, serializer.validated_data)

        return Response(UserNotificationSettingsSerializer(user_settings).data)

    @action(detail=False, methods=['get'])
    def history(self, request):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = NotificationListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = NotificationListSerializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='unread-count')
    def unread_count(self, request):
        service = self.get_service()
        count = service.get_unread_count(request.user)
        return Response({'count': count})

    @action(detail=True, methods=['get'])
    def delivery_attempts(self, request, pk=None):
        notification = self.get_object()
        attempts = DeliveryAttemptRepository.get_by_notification(notification)
        serializer = DeliveryAttemptSerializer(attempts, many=True)
        return Response(serializer.data)


class EscalationRuleViewSet(viewsets.ModelViewSet):
    queryset = EscalationRule.objects.select_related(
        'escalate_to_role', 'notification_type'
    ).all()
    serializer_class = EscalationRuleSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = EscalationRuleFilter
    ordering_fields = ['name', 'trigger_days']
    ordering = ['name']


class ReminderViewSet(viewsets.ModelViewSet):
    queryset = Reminder.objects.select_related('defect', 'inspection').all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = ReminderFilter
    ordering_fields = ['scheduled_at', 'is_sent']
    ordering = ['scheduled_at']

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return ReminderCreateSerializer
        return ReminderSerializer

    def get_service(self):
        return ReminderService()

    def perform_create(self, serializer):
        service = self.get_service()
        service.create_reminder(**serializer.validated_data)


class RoutingRuleViewSet(viewsets.ModelViewSet):
    queryset = RoutingRule.objects.select_related(
        'object_type', 'category', 'criticality', 'responsible_role'
    ).all()
    serializer_class = RoutingRuleSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = RoutingRuleFilter
    ordering_fields = ['name', 'priority']
    ordering = ['-priority', 'name']


class DefectRouteView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get_service(self):
        return RoutingService()

    def get(self, request, defect_id):
        try:
            from apps.defects.models import Defect
            defect = Defect.objects.get(id=defect_id)
        except Exception:
            return Response(
                {'error': 'Defect not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        service = self.get_service()
        routing_rule = service.resolve_route(defect)

        suggested_assignee = None
        if routing_rule:
            from django.contrib.auth import get_user_model
            User = get_user_model()

            users_with_role = User.objects.filter(
                user_roles__role=routing_rule.responsible_role
            ).first()
            suggested_assignee = users_with_role

        serializer = DefectRouteSerializer({
            'routing_rule': routing_rule,
            'suggested_assignee': suggested_assignee
        })

        return Response(serializer.data)

    def post(self, request, defect_id):
        try:
            from apps.defects.models import Defect
            defect = Defect.objects.get(id=defect_id)
        except Exception:
            return Response(
                {'error': 'Defect not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = DefectRouteSetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        success = service.reassign(
            defect=defect,
            user=serializer.validated_data['assignee'],
            assigned_by=request.user
        )

        if success:
            return Response({'status': 'assigned'})

        return Response(
            {'error': 'Assignment failed'},
            status=status.HTTP_400_BAD_REQUEST
        )
