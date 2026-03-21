from django.http import FileResponse
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from apps.defects.models import Defect
from apps.inspections.models import Inspection

from .models import ReportType, ReportTemplate, Report, ActType, Act
from .serializers import (
    ReportTypeSerializer,
    ReportTemplateSerializer,
    ReportSerializer,
    ReportListSerializer,
    ReportGenerateSerializer,
    ObjectReportGenerateSerializer,
    ContractorReportGenerateSerializer,
    ActTypeSerializer,
    ActSerializer,
    ActListSerializer,
    InspectionActGenerateSerializer,
    ResolutionActGenerateSerializer,
)
from .services import ReportService, ActService


class ReportTypeViewSet(viewsets.ModelViewSet):
    queryset = ReportType.objects.filter(is_active=True)
    serializer_class = ReportTypeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ReportType.objects.filter(is_active=True).order_by('name')


class ReportTemplateViewSet(viewsets.ModelViewSet):
    queryset = ReportTemplate.objects.filter(is_active=True)
    serializer_class = ReportTemplateSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = ReportTemplate.objects.filter(is_active=True)
        report_type_id = self.request.query_params.get('report_type')
        if report_type_id:
            queryset = queryset.filter(report_type_id=report_type_id)
        return queryset.select_related('report_type').order_by('report_type', 'name')


class ReportViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Report.objects.filter(
            created_by=self.request.user
        ).select_related('report_type', 'template', 'created_by').order_by('-created_at')

    def get_serializer_class(self):
        if self.action == 'list':
            return ReportListSerializer
        return ReportSerializer

    @action(detail=False, methods=['post'])
    def defects(self, request):
        serializer = ReportGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = ReportService()
        filters = {
            k: v for k, v in serializer.validated_data.items()
            if k != 'format' and v is not None
        }

        report = service.generate_defects_report(
            filters=filters,
            format=serializer.validated_data['format'],
            user=request.user
        )

        return Response(
            ReportSerializer(report, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'])
    def summary(self, request):
        serializer = ReportGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = ReportService()
        filters = {
            k: v for k, v in serializer.validated_data.items()
            if k != 'format' and v is not None
        }

        report = service.generate_status_summary(
            filters=filters,
            format=serializer.validated_data['format'],
            user=request.user
        )

        return Response(
            ReportSerializer(report, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'])
    def contractors(self, request):
        serializer = ContractorReportGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = ReportService()
        filters = {
            k: v for k, v in serializer.validated_data.items()
            if k not in ['format', 'contractor_id'] and v is not None
        }

        report = service.generate_contractor_report(
            contractor_id=serializer.validated_data.get('contractor_id'),
            filters=filters,
            format=serializer.validated_data['format'],
            user=request.user
        )

        return Response(
            ReportSerializer(report, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'])
    def overdue(self, request):
        serializer = ReportGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = ReportService()
        filters = {
            k: v for k, v in serializer.validated_data.items()
            if k != 'format' and v is not None
        }

        report = service.generate_overdue_report(
            filters=filters,
            format=serializer.validated_data['format'],
            user=request.user
        )

        return Response(
            ReportSerializer(report, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'])
    def objects(self, request):
        serializer = ObjectReportGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = ReportService()
        report = service.generate_object_report(
            object_id=str(serializer.validated_data['object_id']),
            format=serializer.validated_data['format'],
            user=request.user
        )

        return Response(
            ReportSerializer(report, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'], url_path='warranty-cases')
    def warranty_cases(self, request):
        serializer = ReportGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = ReportService()
        filters = {
            k: v for k, v in serializer.validated_data.items()
            if k != 'format' and v is not None
        }

        report = service.generate_warranty_cases_report(
            filters=filters,
            format=serializer.validated_data['format'],
            user=request.user
        )

        return Response(
            ReportSerializer(report, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'], url_path='warranty-overdue')
    def warranty_overdue(self, request):
        serializer = ReportGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = ReportService()
        filters = {
            k: v for k, v in serializer.validated_data.items()
            if k != 'format' and v is not None
        }

        report = service.generate_warranty_overdue_report(
            filters=filters,
            format=serializer.validated_data['format'],
            user=request.user
        )

        return Response(
            ReportSerializer(report, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'], url_path='contractor-rework')
    def contractor_rework(self, request):
        serializer = ReportGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        service = ReportService()
        filters = {
            k: v for k, v in serializer.validated_data.items()
            if k != 'format' and v is not None
        }

        report = service.generate_contractor_rework_report(
            filters=filters,
            format=serializer.validated_data['format'],
            user=request.user
        )

        return Response(
            ReportSerializer(report, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        service = ReportService()
        report = service.download_report(pk, request.user)

        if not report:
            return Response(
                {'error': 'Отчет не найден или недоступен'},
                status=status.HTTP_404_NOT_FOUND
            )

        content_type_map = {
            'XLSX': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'PDF': 'application/pdf',
            'CSV': 'text/csv; charset=utf-8',
        }

        response = FileResponse(
            report.file.open('rb'),
            content_type=content_type_map.get(report.format, 'application/octet-stream')
        )
        response['Content-Disposition'] = f'attachment; filename="{report.code}.{report.format.lower()}"'
        return response

    @action(detail=True, methods=['get'], url_path='status')
    def report_status(self, request, pk=None):
        service = ReportService()
        status_info = service.get_report_status(pk)

        if 'error' in status_info:
            return Response(status_info, status=status.HTTP_404_NOT_FOUND)

        return Response(status_info)


class ActTypeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ActType.objects.filter(is_active=True)
    serializer_class = ActTypeSerializer
    permission_classes = [IsAuthenticated]


class ActViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Act.objects.select_related(
            'act_type', 'created_by', 'related_object_type'
        ).order_by('-act_date', '-created_at')

        act_type = self.request.query_params.get('act_type')
        if act_type:
            queryset = queryset.filter(act_type__code=act_type)

        related_object_id = self.request.query_params.get('related_object_id')
        if related_object_id:
            queryset = queryset.filter(related_object_id=related_object_id)

        return queryset

    def get_serializer_class(self):
        if self.action == 'list':
            return ActListSerializer
        return ActSerializer

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        try:
            act = Act.objects.get(id=pk)
        except Act.DoesNotExist:
            return Response(
                {'error': 'Акт не найден'},
                status=status.HTTP_404_NOT_FOUND
            )

        if not act.file:
            return Response(
                {'error': 'Файл акта не найден'},
                status=status.HTTP_404_NOT_FOUND
            )

        response = FileResponse(
            act.file.open('rb'),
            content_type='application/pdf'
        )
        response['Content-Disposition'] = f'attachment; filename="{act.act_number}.pdf"'
        return response

    @action(detail=False, methods=['post'], url_path='inspection')
    def generate_inspection_act(self, request):
        serializer = InspectionActGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            inspection = Inspection.objects.get(
                id=serializer.validated_data['inspection_id']
            )
        except Inspection.DoesNotExist:
            return Response(
                {'error': 'Осмотр не найден'},
                status=status.HTTP_404_NOT_FOUND
            )

        service = ActService()
        act = service.generate_inspection_act(inspection, request.user)

        return Response(
            ActSerializer(act, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['post'], url_path='resolution')
    def generate_resolution_act(self, request):
        serializer = ResolutionActGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            defect = Defect.objects.get(
                id=serializer.validated_data['defect_id']
            )
        except Defect.DoesNotExist:
            return Response(
                {'error': 'Дефект не найден'},
                status=status.HTTP_404_NOT_FOUND
            )

        service = ActService()
        act = service.generate_resolution_act(defect, request.user)

        return Response(
            ActSerializer(act, context={'request': request}).data,
            status=status.HTTP_201_CREATED
        )
