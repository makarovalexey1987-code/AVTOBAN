from django.db.models import Q, Count
from django.http import FileResponse
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter

from .models import (
    InspectionStatus,
    Inspection,
    InspectionParticipant,
    InspectionDefect,
    InspectionMedia
)
from apps.defects.models import DefectMedia
from .serializers import (
    InspectionStatusSerializer,
    InspectionSerializer,
    InspectionListSerializer,
    InspectionCreateSerializer,
    InspectionUpdateSerializer,
    InspectionParticipantSerializer,
    InspectionParticipantCreateSerializer,
    InspectionDefectSerializer,
    InspectionDefectCreateSerializer,
    InspectionMediaSerializer,
    InspectionMediaWithSourceSerializer,
    DefectMediaInspectionListSerializer,
    InspectionMediaCreateSerializer,
    InspectionActSerializer,
    ConfirmParticipationSerializer,
    DeclineParticipationSerializer,
    CancelInspectionSerializer,
    CompleteInspectionSerializer
)
from .filters import InspectionFilter, InspectionStatusFilter
from .services import InspectionService
from .repositories import (
    InspectionRepository,
    InspectionParticipantRepository,
    InspectionDefectRepository,
    InspectionMediaRepository,
    InspectionActRepository
)


class InspectionStatusViewSet(viewsets.ModelViewSet):
    queryset = InspectionStatus.objects.all()
    serializer_class = InspectionStatusSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = InspectionStatusFilter
    ordering_fields = ['order', 'name']
    ordering = ['order']


class InspectionViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = InspectionFilter
    ordering_fields = ['planned_date', 'created_at', 'code']
    ordering = ['-planned_date']

    def get_queryset(self):
        return Inspection.objects.filter(is_deleted=False).select_related(
            'object', 'status', 'created_by', 'completed_by', 'act'
        ).prefetch_related('participants__user', 'participants__contractor').annotate(
            _inspection_media_count=Count('media', distinct=True),
            _defect_media_count=Count('inspection_defects__defect__media', distinct=True),
        )

    def get_serializer_class(self):
        if self.action == 'list':
            return InspectionListSerializer
        if self.action == 'create':
            return InspectionCreateSerializer
        if self.action in ['update', 'partial_update']:
            return InspectionUpdateSerializer
        if self.action == 'invite':
            return InspectionParticipantCreateSerializer
        if self.action == 'confirm':
            return ConfirmParticipationSerializer
        if self.action == 'decline':
            return DeclineParticipationSerializer
        if self.action == 'cancel':
            return CancelInspectionSerializer
        if self.action == 'complete':
            return CompleteInspectionSerializer
        if self.action == 'participants':
            return InspectionParticipantSerializer
        if self.action == 'defects':
            return InspectionDefectSerializer
        if self.action == 'add_defect':
            return InspectionDefectCreateSerializer
        if self.action == 'media':
            return InspectionMediaSerializer
        if self.action == 'upload_media':
            return InspectionMediaCreateSerializer
        if self.action == 'act':
            return InspectionActSerializer
        return InspectionSerializer

    def get_service(self):
        return InspectionService()

    def perform_create(self, serializer):
        service = self.get_service()
        return service.create(serializer.validated_data, self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        inspection = self.perform_create(serializer)
        output_serializer = InspectionSerializer(inspection)
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)

    def perform_update(self, serializer):
        service = self.get_service()
        return service.update(self.get_object(), serializer.validated_data, self.request.user)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        inspection = self.perform_update(serializer)
        output_serializer = InspectionSerializer(inspection)
        return Response(output_serializer.data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        inspection = self.get_object()
        serializer = CancelInspectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        inspection = service.cancel(
            inspection,
            request.user,
            serializer.validated_data.get('reason', '')
        )

        return Response(InspectionSerializer(inspection).data)

    @action(detail=True, methods=['post'])
    def invite(self, request, pk=None):
        inspection = self.get_object()
        serializer = InspectionParticipantCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        participant = service.invite_participant(
            inspection,
            serializer.validated_data,
            request.user
        )

        return Response(
            InspectionParticipantSerializer(participant).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        inspection = self.get_object()
        serializer = ConfirmParticipationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        participation_q = Q(user=request.user)
        if request.user.contractor_id:
            participation_q |= Q(contractor_id=request.user.contractor_id)
        participant = InspectionParticipant.objects.filter(
            inspection=inspection,
        ).filter(participation_q).first()

        if not participant:
            return Response(
                {'error': 'Вы не являетесь участником этого осмотра'},
                status=status.HTTP_400_BAD_REQUEST
            )

        service = self.get_service()
        participant = service.confirm_participation(inspection, participant, request.user)

        return Response(InspectionParticipantSerializer(participant).data)

    @action(detail=True, methods=['post'])
    def decline(self, request, pk=None):
        inspection = self.get_object()
        serializer = DeclineParticipationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        participation_q = Q(user=request.user)
        if request.user.contractor_id:
            participation_q |= Q(contractor_id=request.user.contractor_id)
        participant = InspectionParticipant.objects.filter(
            inspection=inspection,
        ).filter(participation_q).first()

        if not participant:
            return Response(
                {'error': 'Вы не являетесь участником этого осмотра'},
                status=status.HTTP_400_BAD_REQUEST
            )

        service = self.get_service()
        participant = service.decline_participation(
            inspection,
            participant,
            request.user,
            serializer.validated_data.get('reason', '')
        )

        return Response(InspectionParticipantSerializer(participant).data)

    @action(detail=True, methods=['post'])
    def start(self, request, pk=None):
        inspection = self.get_object()
        service = self.get_service()
        inspection = service.start(inspection, request.user)
        return Response(InspectionSerializer(inspection).data)

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        inspection = self.get_object()
        serializer = CompleteInspectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = self.get_service()
        inspection = service.complete(
            inspection,
            request.user,
            serializer.validated_data.get('result_summary', '')
        )

        return Response(InspectionSerializer(inspection).data)

    @action(detail=True, methods=['get'])
    def participants(self, request, pk=None):
        inspection = self.get_object()
        participants = InspectionParticipantRepository.get_by_inspection(inspection)
        serializer = InspectionParticipantSerializer(participants, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='invite-options')
    def invite_options(self, request, pk=None):
        """Справочники для приглашения участников: пользователи и подрядчики."""
        from django.contrib.auth import get_user_model
        from apps.objects.models import Contractor

        self.get_object()
        User = get_user_model()

        users = User.objects.filter(is_active=True).order_by('last_name', 'first_name')
        users_data = [
            {'id': u.id, 'fullName': u.get_full_name() or u.username or u.email}
            for u in users
        ]

        contractors_data = [
            {'id': c.id, 'name': c.name}
            for c in Contractor.objects.all().order_by('name')
        ]

        return Response({'users': users_data, 'contractors': contractors_data})

    @action(detail=True, methods=['get', 'post', 'delete'])
    def defects(self, request, pk=None):
        inspection = self.get_object()
        service = self.get_service()

        if request.method == 'GET':
            defects = InspectionDefectRepository.get_by_inspection(inspection)
            serializer = InspectionDefectSerializer(defects, many=True)
            return Response(serializer.data)

        if request.method == 'POST':
            serializer = InspectionDefectCreateSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)

            from apps.defects.models import Defect
            defect = Defect.objects.filter(
                id=serializer.validated_data['defect_id']
            ).first()

            if not defect:
                return Response(
                    {'error': 'Дефект не найден'},
                    status=status.HTTP_404_NOT_FOUND
                )

            inspection_defect = service.add_defect(
                inspection,
                defect,
                request.user,
                serializer.validated_data.get('notes', '')
            )

            return Response(
                InspectionDefectSerializer(inspection_defect).data,
                status=status.HTTP_201_CREATED
            )

        if request.method == 'DELETE':
            defect_id = request.data.get('defect_id')
            if not defect_id:
                return Response(
                    {'error': 'Необходимо указать defect_id'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            from apps.defects.models import Defect
            defect = Defect.objects.filter(id=defect_id).first()

            if not defect:
                return Response(
                    {'error': 'Дефект не найден'},
                    status=status.HTTP_404_NOT_FOUND
                )

            removed = service.remove_defect(inspection, defect, request.user)

            if removed:
                return Response({'status': 'removed'})
            return Response(
                {'error': 'Дефект не связан с этим осмотром'},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(
        detail=True,
        methods=['get', 'post'],
        parser_classes=[MultiPartParser, FormParser]
    )
    def media(self, request, pk=None):
        inspection = self.get_object()
        service = self.get_service()

        if request.method == 'GET':
            ctx = {'request': request}
            inspection_rows = InspectionMediaRepository.get_by_inspection(inspection)
            defect_ids = InspectionDefect.objects.filter(inspection=inspection).values_list(
                'defect_id', flat=True
            )
            defect_rows = DefectMedia.objects.filter(defect_id__in=defect_ids).select_related(
                'uploaded_by', 'defect'
            )
            merged = []
            for m in inspection_rows:
                merged.append(
                    (
                        m.uploaded_at,
                        InspectionMediaWithSourceSerializer(m, context=ctx).data,
                    )
                )
            for m in defect_rows:
                merged.append(
                    (
                        m.uploaded_at,
                        DefectMediaInspectionListSerializer(m, context=ctx).data,
                    )
                )
            merged.sort(key=lambda x: x[0], reverse=True)
            return Response([item for _, item in merged])

        if request.method == 'POST':
            if inspection.status.code != InspectionStatus.StatusCode.IN_PROGRESS:
                return Response(
                    {'detail': 'Загрузка медиа доступна только в статусе «В процессе».'},
                    status=status.HTTP_403_FORBIDDEN,
                )
            serializer = InspectionMediaCreateSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)

            media = service.add_media(
                inspection,
                serializer.validated_data['file'],
                serializer.validated_data['file_type'],
                request.user,
                serializer.validated_data.get('description', '')
            )

            return Response(
                InspectionMediaWithSourceSerializer(media, context={'request': request}).data,
                status=status.HTTP_201_CREATED
            )

    @action(detail=True, methods=['delete'], url_path='media/(?P<media_id>[^/.]+)')
    def delete_media(self, request, pk=None, media_id=None):
        inspection = self.get_object()
        service = self.get_service()

        if inspection.status.code != InspectionStatus.StatusCode.IN_PROGRESS:
            return Response(
                {'detail': 'Удаление медиа доступно только в статусе «В процессе».'},
                status=status.HTTP_403_FORBIDDEN,
            )

        media = InspectionMedia.objects.filter(
            id=media_id,
            inspection=inspection
        ).first()

        if not media:
            return Response(
                {'error': 'Медиа не найдено'},
                status=status.HTTP_404_NOT_FOUND
            )

        service.delete_media(media)
        return Response({'status': 'deleted'})

    @action(detail=True, methods=['get', 'post'])
    def act(self, request, pk=None):
        inspection = self.get_object()
        service = self.get_service()

        if request.method == 'GET':
            act = InspectionActRepository.get_by_inspection(inspection)
            if not act:
                return Response(
                    {'error': 'Акт не сформирован'},
                    status=status.HTTP_404_NOT_FOUND
                )
            serializer = InspectionActSerializer(act, context={'request': request})
            return Response(serializer.data)

        if request.method == 'POST':
            act = service.generate_act(inspection, request.user)
            serializer = InspectionActSerializer(act, context={'request': request})
            return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'], url_path='act/download')
    def act_download(self, request, pk=None):
        inspection = self.get_object()
        act = InspectionActRepository.get_by_inspection(inspection)
        if not act or not act.file:
            return Response(
                {'error': 'Акт не сформирован или файл отсутствует'},
                status=status.HTTP_404_NOT_FOUND
            )
        filename = f"act_{act.act_number.replace('/', '_')}.pdf"
        return FileResponse(
            act.file.open('rb'),
            as_attachment=True,
            filename=filename,
            content_type='application/pdf'
        )
