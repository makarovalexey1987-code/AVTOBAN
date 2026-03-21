from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .models import DashboardWidget, AnalyticsSnapshot
from .serializers import (
    DashboardWidgetSerializer,
    AnalyticsSnapshotSerializer,
    DashboardDataSerializer,
    DefectsDynamicsSerializer,
    DistributionSerializer,
    TopObjectsSerializer,
    ContractorEfficiencySerializer,
    SLAComplianceSerializer,
    TimeStatsSerializer,
    InspectorWorkloadSerializer,
    TrendsSerializer,
    UserDashboardSerializer,
    UserDashboardUpdateSerializer,
    AnalyticsFilterSerializer,
)
from .services import AnalyticsService


class DashboardWidgetViewSet(viewsets.ModelViewSet):
    queryset = DashboardWidget.objects.all()
    serializer_class = DashboardWidgetSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.action == 'list':
            is_active = self.request.query_params.get('is_active')
            if is_active is not None:
                queryset = queryset.filter(is_active=is_active.lower() == 'true')
        return queryset


class AnalyticsSnapshotViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AnalyticsSnapshot.objects.all()
    serializer_class = AnalyticsSnapshotSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['snapshot_type', 'snapshot_date']


class AnalyticsViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.service = AnalyticsService()

    def _get_filters(self, request):
        serializer = AnalyticsFilterSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        return serializer.validated_data

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
            OpenApiParameter(name='object_type_id', type=int, description='ID типа объекта'),
            OpenApiParameter(name='contractor_id', type=int, description='ID подрядчика'),
            OpenApiParameter(name='category_id', type=str, description='ID категории'),
            OpenApiParameter(name='criticality_id', type=str, description='ID критичности'),
            OpenApiParameter(name='warranty_scope', type=bool, description='Только гарантийный контур'),
        ],
        responses={200: DashboardDataSerializer}
    )
    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        filters = self._get_filters(request)
        data = self.service.get_dashboard_data(request.user, filters)
        return Response(data)

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
            OpenApiParameter(name='period', type=str, description='Группировка: day, week, month'),
        ],
        responses={200: DefectsDynamicsSerializer}
    )
    @action(detail=False, methods=['get'], url_path='defects/dynamics')
    def defects_dynamics(self, request):
        filters = self._get_filters(request)
        period = filters.pop('period', 'day')
        data = self.service.get_defects_dynamics(filters, period)
        return Response({'items': data})

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: DistributionSerializer}
    )
    @action(detail=False, methods=['get'], url_path='defects/distribution/status')
    def status_distribution(self, request):
        filters = self._get_filters(request)
        data = self.service.get_status_distribution(filters)
        return Response({'items': data})

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: DistributionSerializer}
    )
    @action(detail=False, methods=['get'], url_path='defects/distribution/category')
    def category_distribution(self, request):
        filters = self._get_filters(request)
        data = self.service.get_category_distribution(filters)
        return Response({'items': data})

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: DistributionSerializer}
    )
    @action(detail=False, methods=['get'], url_path='defects/distribution/criticality')
    def criticality_distribution(self, request):
        filters = self._get_filters(request)
        data = self.service.get_criticality_distribution(filters)
        return Response({'items': data})

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='limit', type=int, description='Количество объектов'),
        ],
        responses={200: TopObjectsSerializer}
    )
    @action(detail=False, methods=['get'], url_path='objects/top-problematic')
    def top_objects(self, request):
        filters = self._get_filters(request)
        limit = filters.pop('limit', 10)
        data = self.service.get_top_problematic_objects(filters, limit)
        return Response({'items': data})

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: ContractorEfficiencySerializer}
    )
    @action(detail=False, methods=['get'], url_path='contractors/efficiency')
    def contractor_efficiency(self, request):
        filters = self._get_filters(request)
        data = self.service.get_contractor_efficiency(filters)
        return Response({'items': data})

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: SLAComplianceSerializer}
    )
    @action(detail=False, methods=['get'])
    def sla(self, request):
        filters = self._get_filters(request)
        data = self.service.get_sla_compliance(filters)
        return Response(data)

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: TimeStatsSerializer}
    )
    @action(detail=False, methods=['get'], url_path='response-time')
    def response_time(self, request):
        filters = self._get_filters(request)
        data = self.service.get_response_time_stats(filters)
        return Response(data)

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: TimeStatsSerializer}
    )
    @action(detail=False, methods=['get'], url_path='resolution-time')
    def resolution_time(self, request):
        filters = self._get_filters(request)
        data = self.service.get_resolution_time_stats(filters)
        return Response(data)

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: InspectorWorkloadSerializer}
    )
    @action(detail=False, methods=['get'], url_path='inspectors/workload')
    def inspector_workload(self, request):
        filters = self._get_filters(request)
        data = self.service.get_inspector_workload(filters)
        return Response({'items': data})

    @extend_schema(
        parameters=[
            OpenApiParameter(name='date_from', type=str, description='Дата начала периода'),
            OpenApiParameter(name='date_to', type=str, description='Дата окончания периода'),
            OpenApiParameter(name='object_id', type=str, description='ID объекта'),
        ],
        responses={200: TrendsSerializer}
    )
    @action(detail=False, methods=['get'])
    def trends(self, request):
        filters = self._get_filters(request)
        data = self.service.get_trends(filters)
        return Response(data)

    @extend_schema(
        methods=['get'],
        responses={200: UserDashboardSerializer}
    )
    @extend_schema(
        methods=['patch'],
        request=UserDashboardUpdateSerializer,
        responses={200: UserDashboardSerializer}
    )
    @action(detail=False, methods=['get', 'patch'], url_path='user-dashboard')
    def user_dashboard(self, request):
        if request.method == 'GET':
            data = self.service.get_user_dashboard(request.user)
            return Response(data)

        serializer = UserDashboardUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = self.service.update_user_dashboard(
            request.user,
            serializer.validated_data['widgets']
        )
        return Response(data)
