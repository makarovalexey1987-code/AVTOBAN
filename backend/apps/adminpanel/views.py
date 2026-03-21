from django.db import models
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.users.models import User, Role, UserRole
from apps.defects.models import DefectCategory, DefectCriticality, DefectStatus, DefectDisputeReason
from apps.objects.models import ObjectType
from apps.inspections.models import InspectionTypeCatalog

from .models import AuditLog, ImportJob, ExportJob, SystemSetting, DeadlineConfig
from .serializers import (
    AuditLogSerializer, AuditLogListSerializer,
    ImportJobSerializer, ImportJobCreateSerializer,
    ExportJobSerializer, ExportJobCreateSerializer,
    SystemSettingSerializer, DeadlineConfigSerializer,
    UserAdminSerializer, UserAdminCreateSerializer, UserRoleSerializer, RoleSerializer,
    DefectCategoryAdminSerializer, DefectCriticalityAdminSerializer,
    DefectStatusAdminSerializer, ObjectTypeAdminSerializer, DefectDisputeReasonAdminSerializer,
    InspectionTypeCatalogAdminSerializer,
)
from .services import AuditService, ImportService, ExportService, SystemSettingService


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        return request.user.user_roles.filter(role__name='ADMIN').exists()


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all()
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    
    def get_serializer_class(self):
        if self.action == 'list':
            return AuditLogListSerializer
        return AuditLogSerializer

    def get_queryset(self):
        queryset = super().get_queryset().select_related('user', 'entity_type')
        
        params = self.request.query_params
        
        if params.get('user_id'):
            queryset = queryset.filter(user_id=params['user_id'])
        if params.get('action'):
            queryset = queryset.filter(action=params['action'])
        if params.get('entity_type'):
            queryset = queryset.filter(entity_type__model=params['entity_type'].lower())
        if params.get('entity_id'):
            queryset = queryset.filter(entity_id=params['entity_id'])
        if params.get('date_from'):
            queryset = queryset.filter(created_at__gte=params['date_from'])
        if params.get('date_to'):
            queryset = queryset.filter(created_at__lte=params['date_to'])
        if params.get('search'):
            queryset = queryset.filter(entity_repr__icontains=params['search'])
        
        return queryset

    @action(detail=False, methods=['get'], url_path='entity/(?P<entity_type>[^/.]+)/(?P<entity_id>[^/.]+)')
    def entity_history(self, request, entity_type=None, entity_id=None):
        logs = AuditService.get_entity_history(entity_type, entity_id)
        serializer = AuditLogSerializer(logs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='user/(?P<user_id>[^/.]+)')
    def user_actions(self, request, user_id=None):
        filters = {}
        if request.query_params.get('action'):
            filters['action'] = request.query_params['action']
        if request.query_params.get('date_from'):
            filters['date_from'] = request.query_params['date_from']
        if request.query_params.get('date_to'):
            filters['date_to'] = request.query_params['date_to']
        
        logs = AuditService.get_user_actions(user_id, filters)
        serializer = AuditLogSerializer(logs, many=True)
        return Response(serializer.data)


class ImportViewSet(viewsets.ModelViewSet):
    queryset = ImportJob.objects.all()
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    http_method_names = ['get', 'post']

    def get_serializer_class(self):
        if self.action == 'create':
            return ImportJobCreateSerializer
        return ImportJobSerializer

    def get_queryset(self):
        return super().get_queryset().select_related('created_by').order_by('-created_at')

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        job = ImportService.create_import_job(
            file=serializer.validated_data['file'],
            import_type=serializer.validated_data['import_type'],
            user=request.user
        )
        
        validation_result = ImportService.validate_import(job)
        
        if validation_result.get('is_valid'):
            ImportService.process_import(job)
        
        job.refresh_from_db()
        return Response(
            ImportJobSerializer(job).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=['get'], url_path='template/(?P<import_type>[^/.]+)')
    def template(self, request, import_type=None):
        content = ImportService.get_import_template(import_type)
        if content is None:
            return Response(
                {'error': 'Неизвестный тип импорта'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        response = FileResponse(
            content,
            content_type='text/csv; charset=utf-8-sig'
        )
        response['Content-Disposition'] = f'attachment; filename="template_{import_type.lower()}.csv"'
        return response

    @action(detail=True, methods=['post'])
    def retry(self, request, pk=None):
        job = self.get_object()
        
        if job.status not in [ImportJob.Status.FAILED, ImportJob.Status.PARTIAL]:
            return Response(
                {'error': 'Повторная обработка доступна только для заданий с ошибками'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        job.status = ImportJob.Status.PENDING
        job.errors = []
        job.processed_rows = 0
        job.success_rows = 0
        job.error_rows = 0
        job.save()
        
        ImportService.process_import(job)
        
        job.refresh_from_db()
        return Response(ImportJobSerializer(job).data)


class ExportViewSet(viewsets.ModelViewSet):
    queryset = ExportJob.objects.all()
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    http_method_names = ['get', 'post']

    def get_serializer_class(self):
        if self.action == 'create':
            return ExportJobCreateSerializer
        return ExportJobSerializer

    def get_queryset(self):
        return super().get_queryset().select_related('created_by').order_by('-created_at')

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        job = ExportService.create_export_job(
            export_type=serializer.validated_data['export_type'],
            filters=serializer.validated_data.get('filters', {}),
            format=serializer.validated_data.get('format', 'XLSX'),
            user=request.user
        )
        
        ExportService.process_export(job)
        
        job.refresh_from_db()
        return Response(
            ExportJobSerializer(job).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        job = ExportService.download_export(pk, request.user)
        
        if job is None:
            return Response(
                {'error': 'Файл недоступен или срок его действия истек'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        response = FileResponse(
            job.file.open('rb'),
            content_type='application/octet-stream'
        )
        
        ext = 'xlsx' if job.format == 'XLSX' else 'csv'
        response['Content-Disposition'] = f'attachment; filename="{job.code}.{ext}"'
        return response


class UserAdminViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get_serializer_class(self):
        if self.action == 'create':
            return UserAdminCreateSerializer
        return UserAdminSerializer

    def get_queryset(self):
        queryset = super().get_queryset().prefetch_related('user_roles__role')
        
        params = self.request.query_params
        
        if params.get('is_active'):
            queryset = queryset.filter(is_active=params['is_active'].lower() == 'true')
        if params.get('is_verified'):
            queryset = queryset.filter(is_verified=params['is_verified'].lower() == 'true')
        if params.get('role'):
            queryset = queryset.filter(user_roles__role__name=params['role'])
        if params.get('search'):
            search = params['search']
            queryset = queryset.filter(
                models.Q(email__icontains=search) |
                models.Q(username__icontains=search) |
                models.Q(first_name__icontains=search) |
                models.Q(last_name__icontains=search)
            )
        
        return queryset.order_by('-created_at')

    def perform_create(self, serializer):
        user = serializer.save()
        AuditService.log(
            user=self.request.user,
            action=AuditLog.Action.CREATE,
            entity=user,
            request=self.request
        )

    def perform_update(self, serializer):
        old_data = UserAdminSerializer(serializer.instance).data
        user = serializer.save()
        new_data = UserAdminSerializer(user).data
        
        changes = {'old_values': old_data, 'new_values': new_data}
        AuditService.log(
            user=self.request.user,
            action=AuditLog.Action.UPDATE,
            entity=user,
            changes=changes,
            request=self.request
        )

    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        user = self.get_object()
        user.is_active = True
        user.save(update_fields=['is_active'])
        
        AuditService.log(
            user=request.user,
            action=AuditLog.Action.STATUS_CHANGE,
            entity=user,
            changes={'is_active': True},
            request=request
        )
        
        return Response(UserAdminSerializer(user).data)

    @action(detail=True, methods=['post'])
    def deactivate(self, request, pk=None):
        user = self.get_object()
        
        if user == request.user:
            return Response(
                {'error': 'Нельзя деактивировать собственную учетную запись'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user.is_active = False
        user.save(update_fields=['is_active'])
        
        AuditService.log(
            user=request.user,
            action=AuditLog.Action.STATUS_CHANGE,
            entity=user,
            changes={'is_active': False},
            request=request
        )
        
        return Response(UserAdminSerializer(user).data)

    @action(detail=True, methods=['post'], url_path='reset-password')
    def reset_password(self, request, pk=None):
        user = self.get_object()
        from django.utils.crypto import get_random_string
        new_password = get_random_string(12)
        user.set_password(new_password)
        user.save()
        
        AuditService.log(
            user=request.user,
            action=AuditLog.Action.UPDATE,
            entity=user,
            changes={'password_reset': True},
            request=request
        )
        
        return Response({
            'message': 'Пароль успешно сброшен',
            'new_password': new_password
        })

    @action(detail=True, methods=['get', 'post', 'delete'])
    def roles(self, request, pk=None):
        user = self.get_object()
        
        if request.method == 'GET':
            user_roles = user.user_roles.select_related('role', 'assigned_by')
            serializer = UserRoleSerializer(user_roles, many=True)
            return Response(serializer.data)
        
        elif request.method == 'POST':
            role_id = request.data.get('role_id')
            if not role_id:
                return Response(
                    {'error': 'role_id обязателен'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            try:
                role = Role.objects.get(id=role_id)
            except Role.DoesNotExist:
                return Response(
                    {'error': 'Роль не найдена'},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            user_role, created = UserRole.objects.get_or_create(
                user=user,
                role=role,
                defaults={'assigned_by': request.user}
            )
            
            if created:
                AuditService.log(
                    user=request.user,
                    action=AuditLog.Action.ASSIGNMENT,
                    entity=user,
                    changes={'role_assigned': role.name},
                    request=request
                )
            
            return Response(
                UserRoleSerializer(user_role).data,
                status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
            )
        
        elif request.method == 'DELETE':
            role_id = request.data.get('role_id')
            if not role_id:
                return Response(
                    {'error': 'role_id обязателен'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            deleted, _ = UserRole.objects.filter(user=user, role_id=role_id).delete()
            
            if deleted:
                AuditService.log(
                    user=request.user,
                    action=AuditLog.Action.ASSIGNMENT,
                    entity=user,
                    changes={'role_removed': role_id},
                    request=request
                )
            
            return Response(status=status.HTTP_204_NO_CONTENT)


class SystemSettingViewSet(viewsets.ModelViewSet):
    queryset = SystemSetting.objects.all()
    serializer_class = SystemSettingSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    pagination_class = None
    lookup_field = 'key'
    http_method_names = ['get', 'patch']

    def get_queryset(self):
        SystemSettingService.get_all()
        return super().get_queryset()

    def partial_update(self, request, *args, **kwargs):
        instance = self.get_object()
        
        if not instance.is_editable:
            return Response(
                {'error': 'Эта настройка недоступна для редактирования'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        value = request.data.get('value')
        if value is None:
            return Response(
                {'error': 'Значение обязательно'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        setting = SystemSettingService.set(instance.key, value, request.user)
        return Response(SystemSettingSerializer(setting).data)


class DeadlineConfigViewSet(viewsets.ModelViewSet):
    queryset = DeadlineConfig.objects.all()
    serializer_class = DeadlineConfigSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    pagination_class = None
    http_method_names = ['get', 'patch']

    def get_queryset(self):
        return super().get_queryset().select_related('criticality')


class DictionaryViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    
    DICTIONARY_MODELS = {
        'defect-categories': (DefectCategory, DefectCategoryAdminSerializer),
        'defect-criticalities': (DefectCriticality, DefectCriticalityAdminSerializer),
        'criticality-levels': (DefectCriticality, DefectCriticalityAdminSerializer),
        'defect-statuses': (DefectStatus, DefectStatusAdminSerializer),
        'object-types': (ObjectType, ObjectTypeAdminSerializer),
        'inspection-types': (InspectionTypeCatalog, InspectionTypeCatalogAdminSerializer),
        'dispute-reasons': (DefectDisputeReason, DefectDisputeReasonAdminSerializer),
    }

    def _get_model_and_serializer(self, dictionary_type):
        if dictionary_type not in self.DICTIONARY_MODELS:
            return None, None
        return self.DICTIONARY_MODELS[dictionary_type]

    def list(self, request, dictionary_type=None):
        model, serializer_class = self._get_model_and_serializer(dictionary_type)
        if model is None:
            return Response(
                {'error': f'Неизвестный тип справочника: {dictionary_type}'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        queryset = model.objects.all()
        
        if request.query_params.get('is_active'):
            queryset = queryset.filter(is_active=request.query_params['is_active'].lower() == 'true')
        
        serializer = serializer_class(queryset, many=True)
        return Response(serializer.data)

    def retrieve(self, request, dictionary_type=None, pk=None):
        model, serializer_class = self._get_model_and_serializer(dictionary_type)
        if model is None:
            return Response(
                {'error': f'Неизвестный тип справочника: {dictionary_type}'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        instance = get_object_or_404(model, pk=pk)
        serializer = serializer_class(instance)
        return Response(serializer.data)

    def create(self, request, dictionary_type=None):
        model, serializer_class = self._get_model_and_serializer(dictionary_type)
        if model is None:
            return Response(
                {'error': f'Неизвестный тип справочника: {dictionary_type}'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()
        
        AuditService.log(
            user=request.user,
            action=AuditLog.Action.CREATE,
            entity=instance,
            request=request
        )
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def update(self, request, dictionary_type=None, pk=None):
        model, serializer_class = self._get_model_and_serializer(dictionary_type)
        if model is None:
            return Response(
                {'error': f'Неизвестный тип справочника: {dictionary_type}'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        instance = get_object_or_404(model, pk=pk)
        serializer = serializer_class(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        
        old_data = serializer_class(instance).data
        instance = serializer.save()
        new_data = serializer_class(instance).data
        
        AuditService.log(
            user=request.user,
            action=AuditLog.Action.UPDATE,
            entity=instance,
            changes={'old_values': old_data, 'new_values': new_data},
            request=request
        )
        
        return Response(serializer.data)

    def destroy(self, request, dictionary_type=None, pk=None):
        model, serializer_class = self._get_model_and_serializer(dictionary_type)
        if model is None:
            return Response(
                {'error': f'Неизвестный тип справочника: {dictionary_type}'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        instance = get_object_or_404(model, pk=pk)
        
        if hasattr(instance, 'is_active'):
            instance.is_active = False
            instance.save(update_fields=['is_active'])
            
            AuditService.log(
                user=request.user,
                action=AuditLog.Action.DELETE,
                entity=instance,
                changes={'soft_delete': True},
                request=request
            )
        else:
            AuditService.log(
                user=request.user,
                action=AuditLog.Action.DELETE,
                entity=instance,
                request=request
            )
            instance.delete()
        
        return Response(status=status.HTTP_204_NO_CONTENT)


class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    pagination_class = None
