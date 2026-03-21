from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db.models import Count, Q

from .models import (
    DefectCategory,
    DefectCriticality,
    DefectStatus,
    StatusTransition,
    Defect,
    DefectMedia,
    DefectGroup,
    DefectTemplate,
)
from .serializers import (
    DefectCategorySerializer,
    DefectCategoryCreateSerializer,
    DefectCriticalitySerializer,
    DefectCriticalityCreateSerializer,
    DefectStatusSerializer,
    DefectStatusCreateSerializer,
    StatusTransitionSerializer,
    DefectSerializer,
    DefectListSerializer,
    DefectCreateSerializer,
    DefectUpdateSerializer,
    DefectMediaSerializer,
    DefectMediaUploadSerializer,
    DefectGroupSerializer,
    DefectGroupCreateSerializer,
    DefectTemplateSerializer,
    DefectTemplateCreateSerializer,
    DefectFromTemplateSerializer,
    StatusHistorySerializer,
    DefectRouteSerializer,
    ChangeStatusSerializer,
    DisputeSerializer,
    ResolveDefectDisputeSerializer,
    RejectSerializer,
    DuplicateCheckSerializer,
    AssignContractorSerializer,
)
from .filters import (
    DefectCategoryFilter,
    DefectCriticalityFilter,
    DefectStatusFilter,
    DefectFilter,
    DefectTemplateFilter,
)
from apps.users.services import UserService

from .services import DefectService, DefectTemplateService
from .repositories import (
    DefectRepository,
    DefectStatusRepository,
    StatusHistoryRepository,
    DefectRouteRepository,
    DefectMediaRepository,
)


class DefectCategoryViewSet(viewsets.ModelViewSet):
    queryset = DefectCategory.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = DefectCategoryFilter
    ordering_fields = ['name', 'code', 'created_at']
    ordering = ['name']

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return DefectCategoryCreateSerializer
        return DefectCategorySerializer

    @action(detail=True, methods=['get'])
    def children(self, request, pk=None):
        category = self.get_object()
        children = category.children.filter(is_active=True)
        serializer = DefectCategorySerializer(children, many=True)
        return Response(serializer.data)


class DefectCriticalityViewSet(viewsets.ModelViewSet):
    queryset = DefectCriticality.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = DefectCriticalityFilter
    ordering_fields = ['level', 'name', 'created_at']
    ordering = ['level']

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return DefectCriticalityCreateSerializer
        return DefectCriticalitySerializer


class DefectStatusViewSet(viewsets.ModelViewSet):
    queryset = DefectStatus.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = DefectStatusFilter
    ordering_fields = ['order', 'name', 'created_at']
    ordering = ['order']

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return DefectStatusCreateSerializer
        return DefectStatusSerializer

    @action(detail=True, methods=['get'])
    def transitions(self, request, pk=None):
        status_obj = self.get_object()
        transitions = StatusTransition.objects.filter(
            from_status=status_obj,
            is_active=True
        ).select_related('to_status')
        serializer = StatusTransitionSerializer(transitions, many=True)
        return Response(serializer.data)


class StatusTransitionViewSet(viewsets.ModelViewSet):
    queryset = StatusTransition.objects.all().select_related('from_status', 'to_status')
    serializer_class = StatusTransitionSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['from_status', 'to_status', 'is_active']


class DefectTemplateViewSet(viewsets.ModelViewSet):
    queryset = DefectTemplate.objects.all().select_related('category', 'criticality', 'created_by')
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = DefectTemplateFilter
    ordering_fields = ['name', 'created_at']
    ordering = ['name']

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return DefectTemplateCreateSerializer
        return DefectTemplateSerializer

    def get_service(self):
        return DefectTemplateService()

    def perform_create(self, serializer):
        service = self.get_service()
        service.create(serializer.validated_data, self.request.user)

    def perform_update(self, serializer):
        service = self.get_service()
        service.update(self.get_object(), serializer.validated_data)

    @action(detail=True, methods=['post'])
    def deactivate(self, request, pk=None):
        template = self.get_object()
        service = self.get_service()
        service.deactivate(template)
        return Response({'status': 'deactivated'})


class DefectViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = DefectFilter
    ordering_fields = [
        'code', 'created_at', 'detected_at', 'response_deadline',
        'resolution_deadline', 'criticality__level',
        'object__name', 'category__name', 'status__order', 'status__name',
        'assigned_contractor__name'
    ]
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = Defect.objects.filter(is_deleted=False).select_related(
            'object', 'object__object_type', 'category', 'criticality',
            'status', 'assigned_contractor', 'created_by'
        ).annotate(media_count=Count('media'))
        user = self.request.user
        if user and UserService.has_role(user, 'CONTRACTOR') and user.contractor_id:
            # Подрядчик видит: назначенные ему; созданные им; без исполнителя на объектах,
            # где он указан в активных привязках (если автоназначение по матрице не сработало).
            cid = user.contractor_id
            queryset = queryset.filter(
                Q(assigned_contractor_id=cid)
                | Q(created_by=user)
                | Q(
                    assigned_contractor__isnull=True,
                    object__object_contractors__contractor_id=cid,
                    object__object_contractors__is_active=True,
                )
            ).distinct()
        return queryset

    def get_serializer_class(self):
        if self.action == 'list':
            return DefectListSerializer
        if self.action == 'create':
            return DefectCreateSerializer
        if self.action in ['update', 'partial_update']:
            return DefectUpdateSerializer
        if self.action == 'change_status':
            return ChangeStatusSerializer
        if self.action == 'from_template':
            return DefectFromTemplateSerializer
        if self.action == 'dispute':
            return DisputeSerializer
        if self.action == 'resolve_dispute':
            return ResolveDefectDisputeSerializer
        if self.action == 'reject':
            return RejectSerializer
        if self.action in ['duplicates', 'check_duplicates']:
            return DuplicateCheckSerializer
        if self.action == 'assign_contractor':
            return AssignContractorSerializer
        if self.action == 'media':
            return DefectMediaSerializer
        if self.action == 'upload_media':
            return DefectMediaUploadSerializer
        if self.action == 'history':
            return StatusHistorySerializer
        if self.action == 'routes':
            return DefectRouteSerializer
        if self.action == 'group':
            return DefectGroupCreateSerializer
        return DefectSerializer

    def get_service(self):
        return DefectService()

    def perform_create(self, serializer):
        service = self.get_service()
        return service.create(serializer.validated_data, self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            defect = self.perform_create(serializer)
        except ValidationError as e:
            if getattr(e, 'message_dict', None):
                detail = e.message_dict
            elif getattr(e, 'messages', None):
                detail = [str(m) for m in e.messages]
            else:
                detail = str(e)
            return Response({'detail': detail}, status=status.HTTP_400_BAD_REQUEST)
        output_serializer = DefectSerializer(defect, context={'request': request})
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)

    def perform_update(self, serializer):
        service = self.get_service()
        return service.update(self.get_object(), serializer.validated_data, self.request.user)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        defect = self.perform_update(serializer)
        output_serializer = DefectSerializer(defect, context={'request': request})
        return Response(output_serializer.data)

    @action(detail=True, methods=['post'], url_path='from-copy')
    def from_copy(self, request, pk=None):
        service = self.get_service()
        try:
            defect = service.create_from_copy(pk, request.user)
            serializer = DefectSerializer(defect, context={'request': request})
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], url_path='from-template')
    def from_template(self, request, pk=None):
        serializer = DefectFromTemplateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        try:
            defect = service.create_from_template(pk, serializer.validated_data, request.user)
            output_serializer = DefectSerializer(defect, context={'request': request})
            return Response(output_serializer.data, status=status.HTTP_201_CREATED)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], url_path='status')
    def change_status(self, request, pk=None):
        defect = self.get_object()
        serializer = ChangeStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        try:
            defect = service.change_status(
                defect,
                serializer.validated_data['status'],
                request.user,
                serializer.validated_data.get('comment', '')
            )
            output_serializer = DefectSerializer(defect, context={'request': request})
            return Response(output_serializer.data)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        defect = self.get_object()
        service = self.get_service()
        try:
            defect = service.accept_work(defect, request.user)
            serializer = DefectSerializer(defect, context={'request': request})
            return Response(serializer.data)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def dispute(self, request, pk=None):
        defect = self.get_object()
        serializer = DisputeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        try:
            defect = service.initiate_dispute(
                defect,
                request.user,
                serializer.validated_data['reason']
            )
            output_serializer = DefectSerializer(defect, context={'request': request})
            return Response(output_serializer.data)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], url_path='resolve-dispute')
    def resolve_dispute(self, request, pk=None):
        defect = self.get_object()
        serializer = ResolveDefectDisputeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        try:
            defect = service.resolve_dispute(
                defect,
                request.user,
                serializer.validated_data['outcome'],
                serializer.validated_data['resolution'],
            )
            output_serializer = DefectSerializer(defect, context={'request': request})
            return Response(output_serializer.data)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], url_path='submit-resolution')
    def submit_resolution(self, request, pk=None):
        defect = self.get_object()
        comment = request.data.get('comment', '')

        service = self.get_service()
        try:
            defect = service.submit_resolution(defect, request.user, comment)
            serializer = DefectSerializer(defect, context={'request': request})
            return Response(serializer.data)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        defect = self.get_object()
        comment = request.data.get('comment', '')

        service = self.get_service()
        try:
            defect = service.confirm_closure(defect, request.user, comment)
            serializer = DefectSerializer(defect, context={'request': request})
            return Response(serializer.data)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        defect = self.get_object()
        serializer = RejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        try:
            defect = service.reject_closure(
                defect,
                request.user,
                serializer.validated_data['comment']
            )
            output_serializer = DefectSerializer(defect, context={'request': request})
            return Response(output_serializer.data)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        defect = self.get_object()
        history = StatusHistoryRepository.get_by_defect(defect)
        serializer = StatusHistorySerializer(history, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get', 'post'], parser_classes=[MultiPartParser, FormParser])
    def media(self, request, pk=None):
        defect = self.get_object()

        if request.method == 'GET':
            media = DefectMediaRepository.get_by_defect(defect)
            serializer = DefectMediaSerializer(media, many=True, context={'request': request})
            return Response(serializer.data)

        try:
            serializer = DefectMediaUploadSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)

            service = self.get_service()
            media = service.add_media(
                defect,
                serializer.validated_data['file'],
                serializer.validated_data['file_type'],
                request.user
            )
            output_serializer = DefectMediaSerializer(media, context={'request': request})
            return Response(output_serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            if getattr(settings, 'DEBUG', False):
                import traceback
                return Response(
                    {'detail': str(e), 'type': type(e).__name__, 'traceback': traceback.format_exc()},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR,
                )
            raise

    @action(detail=True, methods=['get'])
    def routes(self, request, pk=None):
        defect = self.get_object()
        routes = DefectRouteRepository.get_by_defect(defect)
        serializer = DefectRouteSerializer(routes, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def duplicates(self, request):
        serializer = DuplicateCheckSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        duplicates = service.check_duplicates(
            serializer.validated_data['object_id'].id,
            serializer.validated_data['category_id'].id,
            serializer.validated_data.get('location', '')
        )
        output_serializer = DefectListSerializer(duplicates, many=True)
        return Response(output_serializer.data)

    @action(detail=False, methods=['get'], url_path='check-duplicates')
    def check_duplicates(self, request):
        serializer = DuplicateCheckSerializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        duplicates = service.check_duplicates(
            serializer.validated_data['object_id'].id,
            serializer.validated_data['category_id'].id,
            serializer.validated_data.get('location', '')
        )
        similar_defects = list(duplicates)
        output_serializer = DefectListSerializer(similar_defects, many=True)
        return Response({
            'is_duplicate': len(similar_defects) > 0,
            'similar_defects': output_serializer.data,
        })

    @action(detail=True, methods=['post'], url_path='assign-contractor')
    def assign_contractor(self, request, pk=None):
        defect = self.get_object()
        serializer = AssignContractorSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        try:
            defect = service.assign_contractor(
                defect,
                serializer.validated_data['contractor'],
                request.user
            )
            output_serializer = DefectSerializer(defect, context={'request': request})
            return Response(output_serializer.data)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def group(self, request):
        serializer = DefectGroupCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        try:
            group = service.group_defects(
                serializer.validated_data['defect_ids'],
                serializer.validated_data['name'],
                request.user
            )
            output_serializer = DefectGroupSerializer(group)
            return Response(output_serializer.data, status=status.HTTP_201_CREATED)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def overdue(self, request):
        defects = DefectRepository.get_overdue()
        page = self.paginate_queryset(defects)
        if page is not None:
            serializer = DefectListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = DefectListSerializer(defects, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='awaiting-response')
    def awaiting_response(self, request):
        defects = DefectRepository.get_awaiting_response()
        page = self.paginate_queryset(defects)
        if page is not None:
            serializer = DefectListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = DefectListSerializer(defects, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['delete'])
    def soft_delete(self, request, pk=None):
        defect = self.get_object()
        service = self.get_service()
        service.soft_delete(defect, request.user)
        return Response({'status': 'deleted'}, status=status.HTTP_204_NO_CONTENT)


class DefectGroupViewSet(viewsets.ModelViewSet):
    queryset = DefectGroup.objects.all().prefetch_related('defects')
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    ordering_fields = ['name', 'created_at']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action in ['create']:
            return DefectGroupCreateSerializer
        return DefectGroupSerializer

    def get_queryset(self):
        return DefectGroup.objects.filter(
            created_by=self.request.user
        ).prefetch_related('defects')

    def perform_create(self, serializer):
        service = DefectService()
        return service.group_defects(
            serializer.validated_data['defect_ids'],
            serializer.validated_data['name'],
            self.request.user
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            group = self.perform_create(serializer)
            output_serializer = DefectGroupSerializer(group)
            return Response(output_serializer.data, status=status.HTTP_201_CREATED)
        except ValidationError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
