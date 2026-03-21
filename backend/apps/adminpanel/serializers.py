from rest_framework import serializers
from django.contrib.contenttypes.models import ContentType

from apps.users.models import User, Role, UserRole
from apps.defects.models import DefectCategory, DefectCriticality, DefectStatus, DefectDisputeReason
from apps.objects.models import ObjectType
from apps.inspections.models import InspectionTypeCatalog

from .models import AuditLog, ImportJob, ExportJob, SystemSetting, DeadlineConfig


class AuditLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True, allow_null=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    entity_type_name = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = [
            'id', 'user', 'user_email', 'action', 'action_display',
            'entity_type', 'entity_type_name', 'entity_id', 'entity_repr',
            'changes', 'ip_address', 'user_agent', 'created_at'
        ]
        read_only_fields = fields

    def get_entity_type_name(self, obj):
        if obj.entity_type:
            return obj.entity_type.model
        return None


class AuditLogListSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True, allow_null=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)

    class Meta:
        model = AuditLog
        fields = [
            'id', 'user_email', 'action', 'action_display',
            'entity_repr', 'ip_address', 'created_at'
        ]
        read_only_fields = fields


class ImportJobSerializer(serializers.ModelSerializer):
    import_type_display = serializers.CharField(source='get_import_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    created_by_email = serializers.CharField(source='created_by.email', read_only=True, allow_null=True)

    class Meta:
        model = ImportJob
        fields = [
            'id', 'code', 'import_type', 'import_type_display',
            'file', 'file_name', 'status', 'status_display',
            'total_rows', 'processed_rows', 'success_rows', 'error_rows',
            'errors', 'result_file', 'created_by', 'created_by_email',
            'created_at', 'started_at', 'completed_at'
        ]
        read_only_fields = [
            'id', 'code', 'status', 'total_rows', 'processed_rows',
            'success_rows', 'error_rows', 'errors', 'result_file',
            'created_by', 'created_at', 'started_at', 'completed_at'
        ]


class ImportJobCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImportJob
        fields = ['import_type', 'file']

    def validate_file(self, value):
        max_size = 50 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError('Размер файла не должен превышать 50 МБ')
        
        ext = value.name.lower().split('.')[-1]
        if ext not in ['csv', 'xlsx', 'xls']:
            raise serializers.ValidationError('Допустимые форматы: CSV, XLSX, XLS')
        
        return value

    def create(self, validated_data):
        validated_data['file_name'] = validated_data['file'].name
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class ExportJobSerializer(serializers.ModelSerializer):
    export_type_display = serializers.CharField(source='get_export_type_display', read_only=True)
    format_display = serializers.CharField(source='get_format_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    created_by_email = serializers.CharField(source='created_by.email', read_only=True, allow_null=True)
    is_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = ExportJob
        fields = [
            'id', 'code', 'export_type', 'export_type_display',
            'format', 'format_display', 'filters', 'status', 'status_display',
            'file', 'file_size', 'created_by', 'created_by_email',
            'created_at', 'completed_at', 'expires_at', 'is_expired'
        ]
        read_only_fields = [
            'id', 'code', 'status', 'file', 'file_size',
            'created_by', 'created_at', 'completed_at', 'expires_at'
        ]


class ExportJobCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExportJob
        fields = ['export_type', 'format', 'filters']

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class SystemSettingSerializer(serializers.ModelSerializer):
    updated_by_email = serializers.CharField(source='updated_by.email', read_only=True, allow_null=True)

    class Meta:
        model = SystemSetting
        fields = [
            'id', 'key', 'value', 'description', 'is_editable',
            'updated_by', 'updated_by_email', 'updated_at'
        ]
        read_only_fields = ['id', 'key', 'description', 'is_editable', 'updated_by', 'updated_at']

    def validate(self, attrs):
        if self.instance and not self.instance.is_editable:
            raise serializers.ValidationError('Эта настройка недоступна для редактирования')
        return attrs


class DeadlineConfigSerializer(serializers.ModelSerializer):
    criticality_name = serializers.CharField(source='criticality.name', read_only=True)
    criticality_code = serializers.CharField(source='criticality.code', read_only=True)
    criticality_level = serializers.IntegerField(source='criticality.level', read_only=True)

    class Meta:
        model = DeadlineConfig
        fields = [
            'id', 'criticality', 'criticality_name', 'criticality_code', 'criticality_level',
            'response_days', 'resolution_days', 'reminder_days_before',
            'escalation_days_after', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'criticality', 'created_at', 'updated_at']

    def validate_reminder_days_before(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError('Должен быть списком чисел')
        for item in value:
            if not isinstance(item, int) or item < 0:
                raise serializers.ValidationError('Все значения должны быть положительными числами')
        return sorted(value, reverse=True)


class UserAdminSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name', 'full_name',
            'phone', 'position', 'organization', 'is_active', 'is_verified',
            'is_staff', 'is_superuser', 'roles', 'created_at', 'updated_at', 'last_login'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'last_login']

    def get_roles(self, obj):
        return [
            {
                'id': ur.role.id,
                'name': ur.role.name,
                'display_name': ur.role.get_name_display(),
                'assigned_at': ur.assigned_at
            }
            for ur in obj.user_roles.select_related('role').all()
        ]

    def get_full_name(self, obj):
        return f'{obj.first_name} {obj.last_name}'.strip() or obj.username


class UserAdminCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)
    role = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = [
            'email', 'username', 'password', 'first_name', 'last_name',
            'phone', 'position', 'organization', 'is_active', 'is_verified', 'role'
        ]

    def create(self, validated_data):
        role_name = validated_data.pop('role', None)
        password = validated_data.pop('password', None)
        
        user = User.objects.create(**validated_data)
        
        if password:
            user.set_password(password)
        else:
            user.set_password(User.objects.make_random_password())
        user.save()
        
        if role_name:
            try:
                role = Role.objects.get(name=role_name)
                UserRole.objects.create(
                    user=user,
                    role=role,
                    assigned_by=self.context['request'].user
                )
            except Role.DoesNotExist:
                pass
        
        return user


class UserRoleSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source='role.name', read_only=True)
    role_display_name = serializers.CharField(source='role.get_name_display', read_only=True)
    assigned_by_email = serializers.CharField(source='assigned_by.email', read_only=True, allow_null=True)

    class Meta:
        model = UserRole
        fields = ['id', 'role', 'role_name', 'role_display_name', 'assigned_at', 'assigned_by', 'assigned_by_email']
        read_only_fields = ['id', 'assigned_at', 'assigned_by']


class RoleSerializer(serializers.ModelSerializer):
    display_name = serializers.CharField(source='get_name_display', read_only=True)

    class Meta:
        model = Role
        fields = ['id', 'name', 'display_name', 'description', 'permissions']


class DictionaryItemSerializer(serializers.Serializer):
    id = serializers.CharField(read_only=True)
    name = serializers.CharField()
    code = serializers.CharField(required=False)
    description = serializers.CharField(required=False, allow_blank=True)
    is_active = serializers.BooleanField(default=True)
    
    extra_fields = serializers.DictField(required=False)

    def to_representation(self, instance):
        data = {
            'id': str(instance.pk),
            'name': instance.name,
            'is_active': getattr(instance, 'is_active', True),
        }
        
        if hasattr(instance, 'code'):
            data['code'] = instance.code
        if hasattr(instance, 'description'):
            data['description'] = instance.description
        if hasattr(instance, 'color'):
            data['color'] = instance.color
        if hasattr(instance, 'level'):
            data['level'] = instance.level
        if hasattr(instance, 'order'):
            data['order'] = instance.order
        if hasattr(instance, 'response_days'):
            data['response_days'] = instance.response_days
        if hasattr(instance, 'resolution_days'):
            data['resolution_days'] = instance.resolution_days
        if hasattr(instance, 'is_initial'):
            data['is_initial'] = instance.is_initial
        if hasattr(instance, 'is_final'):
            data['is_final'] = instance.is_final
        if hasattr(instance, 'parent_id'):
            data['parent_id'] = str(instance.parent_id) if instance.parent_id else None
        
        return data


class DefectCategoryAdminSerializer(serializers.ModelSerializer):
    parent_name = serializers.CharField(source='parent.name', read_only=True, allow_null=True)

    class Meta:
        model = DefectCategory
        fields = [
            'id', 'name', 'code', 'description', 'parent', 'parent_name',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class DefectCriticalityAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectCriticality
        fields = [
            'id', 'name', 'code', 'level', 'color',
            'response_days', 'resolution_days', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class DefectStatusAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectStatus
        fields = [
            'id', 'name', 'code', 'color', 'order',
            'is_initial', 'is_final', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ObjectTypeAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = ObjectType
        fields = ['id', 'name', 'description', 'is_active']
        read_only_fields = ['id']


class InspectionTypeCatalogAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = InspectionTypeCatalog
        fields = [
            'id', 'name', 'code', 'description', 'is_active',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class DefectDisputeReasonAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectDisputeReason
        fields = ['id', 'name', 'code', 'description', 'is_active']
        read_only_fields = ['id']
