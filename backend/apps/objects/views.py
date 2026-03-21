import logging
import time
from datetime import datetime

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from apps.users.permissions import IsInspector
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter
from django.core.exceptions import ValidationError

from .models import ObjectType, Contractor, Object, ObjectContractor, ObjectChangeLog
from .serializers import (
    ObjectTypeSerializer,
    ContractorSerializer,
    ContractorCreateSerializer,
    ObjectSerializer,
    ObjectListSerializer,
    ObjectCreateSerializer,
    ObjectUpdateSerializer,
    ObjectContractorSerializer,
    ObjectContractorCreateSerializer,
    ObjectChangeLogSerializer,
    ObjectExportSerializer,
    ObjectDefectHistorySerializer,
)
from .filters import ObjectFilter, ContractorFilter, ObjectTypeFilter
from .services import ObjectService, ContractorService
from .repositories import ObjectRepository, ObjectContractorRepository, ObjectChangeLogRepository

logger = logging.getLogger(__name__)


class ObjectTypeViewSet(viewsets.ModelViewSet):
    queryset = ObjectType.objects.all()
    serializer_class = ObjectTypeSerializer
    permission_classes = [IsAuthenticated, IsInspector]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    pagination_class = None  # справочник, возвращаем все записи без пагинации

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsInspector()]
    filterset_class = ObjectTypeFilter
    ordering_fields = ['name', 'id']
    ordering = ['name']


class ContractorViewSet(viewsets.ModelViewSet):
    queryset = Contractor.objects.all()
    permission_classes = [IsAuthenticated, IsInspector]
    filter_backends = [DjangoFilterBackend, OrderingFilter]

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsInspector()]
    filterset_class = ContractorFilter
    ordering_fields = ['name', 'created_at']
    ordering = ['name']

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return ContractorCreateSerializer
        return ContractorSerializer

    def get_service(self):
        return ContractorService()

    def perform_create(self, serializer):
        service = self.get_service()
        obj = service.create(serializer.validated_data)
        serializer.instance = obj

    def perform_update(self, serializer):
        service = self.get_service()
        obj = service.update(self.get_object(), serializer.validated_data)
        serializer.instance = obj
        obj.refresh_from_db()

    @action(detail=True, methods=['post'])
    def deactivate(self, request, pk=None):
        contractor = self.get_object()
        service = self.get_service()
        service.deactivate(contractor)
        return Response({'status': 'deactivated'})

    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        contractor = self.get_object()
        service = self.get_service()
        service.activate(contractor)
        return Response({'status': 'activated'})


class ObjectViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = ObjectFilter
    ordering_fields = ['name', 'code', 'created_at', 'warranty_end_date']
    ordering = ['-created_at']

    def get_queryset(self):
        return Object.objects.filter(is_deleted=False).select_related(
            'object_type', 'responsible_user'
        ).prefetch_related('object_contractors__contractor')

    def get_serializer_class(self):
        if self.action == 'list':
            return ObjectListSerializer
        if self.action == 'create':
            return ObjectCreateSerializer
        if self.action in ['update', 'partial_update']:
            return ObjectUpdateSerializer
        if self.action == 'export':
            return ObjectExportSerializer
        if self.action == 'contractors':
            return ObjectContractorSerializer
        if self.action == 'add_contractor':
            return ObjectContractorCreateSerializer
        if self.action == 'history':
            return ObjectChangeLogSerializer
        return ObjectSerializer

    def get_service(self):
        return ObjectService()

    def list(self, request, *args, **kwargs):
        start = time.time()
        response = super().list(request, *args, **kwargs)
        duration_ms = int((time.time() - start) * 1000)
        count = response.data.get('count', len(response.data.get('results', [])))
        logger.info(
            "[AVTO_TIMING] Objects list API: ответ сформирован",
            extra={"duration_ms": duration_ms, "count": count},
        )
        return response

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        output_serializer = ObjectSerializer(serializer.instance, context={'request': request})
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)

    def perform_create(self, serializer):
        data = dict(serializer.validated_data)
        data.setdefault('status', Object.Status.DRAFT)
        service = self.get_service()
        obj = service.create(data, self.request.user)
        serializer.instance = obj

    def perform_update(self, serializer):
        service = self.get_service()
        obj = service.update(self.get_object(), serializer.validated_data, self.request.user)
        serializer.instance = obj
        obj.refresh_from_db()

    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        obj = self.get_object()
        if obj.status == Object.Status.ACTIVE:
            return Response({'status': 'active', 'detail': 'Object is already active'})
        service = self.get_service()
        try:
            service.activate(obj, request.user)
        except ValidationError as e:
            detail = getattr(e, 'message_dict', None) or getattr(e, 'messages', [str(e)])
            return Response(detail if isinstance(detail, dict) else {'detail': detail}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'status': 'active'})

    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        obj = self.get_object()
        service = self.get_service()
        service.archive(obj, request.user)
        return Response({'status': 'archived'})

    @action(detail=True, methods=['post'])
    def restore(self, request, pk=None):
        obj = Object.objects.filter(pk=pk, is_deleted=True).first()
        if not obj:
            return Response(
                {'error': 'Object not found or not archived'},
                status=status.HTTP_404_NOT_FOUND
            )
        service = self.get_service()
        service.restore(obj, request.user)
        return Response({'status': 'restored'})

    @action(detail=True, methods=['get'])
    def defects(self, request, pk=None):
        obj = self.get_object()
        service = self.get_service()
        date_from_raw = request.query_params.get('date_from')
        date_to_raw = request.query_params.get('date_to')
        date_from = None
        date_to = None
        if date_from_raw:
            try:
                date_from = datetime.strptime(date_from_raw, '%Y-%m-%d').date()
            except ValueError:
                pass
        if date_to_raw:
            try:
                date_to = datetime.strptime(date_to_raw, '%Y-%m-%d').date()
            except ValueError:
                pass
        category_id = request.query_params.get('category_id') or None
        defects = service.get_defect_history(
            obj,
            date_from=date_from,
            date_to=date_to,
            category_id=category_id,
        )
        serializer = ObjectDefectHistorySerializer(defects, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        obj = self.get_object()
        logs = ObjectChangeLogRepository.get_by_object(obj)
        serializer = ObjectChangeLogSerializer(logs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def export(self, request, pk=None):
        obj = self.get_object()
        serializer = ObjectExportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        export_data = service.export(obj, serializer.validated_data.get('format', 'json'))
        return Response(export_data)

    @action(detail=True, methods=['get'])
    def contractors(self, request, pk=None):
        obj = self.get_object()
        contractors = ObjectContractorRepository.get_by_object(obj)
        serializer = ObjectContractorSerializer(contractors, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], url_path='contractors/add')
    def add_contractor(self, request, pk=None):
        obj = self.get_object()
        serializer = ObjectContractorCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        contractor = serializer.validated_data.pop('contractor')
        object_contractor = service.assign_contractor(obj, contractor, serializer.validated_data)

        return Response(
            ObjectContractorSerializer(object_contractor).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['delete'], url_path='contractors/(?P<contractor_id>[^/.]+)')
    def remove_contractor(self, request, pk=None, contractor_id=None):
        obj = self.get_object()
        contractor = Contractor.objects.filter(pk=contractor_id).first()

        if not contractor:
            return Response(
                {'error': 'Contractor not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        service = self.get_service()
        removed = service.remove_contractor(obj, contractor)

        if removed:
            return Response({'status': 'removed'})
        return Response(
            {'error': 'Contractor not assigned to this object'},
            status=status.HTTP_400_BAD_REQUEST
        )
