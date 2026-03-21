from rest_framework import serializers
from django.contrib.auth import get_user_model

from apps.core.utils import validate_road_address
from .models import (
    DefectCategory,
    DefectCriticality,
    DefectStatus,
    StatusTransition,
    Defect,
    DefectMedia,
    DefectGroup,
    DefectTemplate,
    StatusHistory,
    DefectRoute,
)
from apps.objects.models import Object, Contractor
from apps.objects.serializers import ContractorSerializer

User = get_user_model()


class UserShortSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'email']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class DefectCategorySerializer(serializers.ModelSerializer):
    parent_name = serializers.CharField(source='parent.name', read_only=True, allow_null=True)
    full_path = serializers.SerializerMethodField()
    children_count = serializers.SerializerMethodField()

    class Meta:
        model = DefectCategory
        fields = [
            'id', 'name', 'code', 'work_type', 'description', 'parent', 'parent_name',
            'full_path', 'children_count', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_full_path(self, obj):
        return obj.get_full_path()

    def get_children_count(self, obj):
        return obj.children.filter(is_active=True).count()


class DefectCategoryCreateSerializer(serializers.ModelSerializer):
    parent_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCategory.objects.all(),
        source='parent',
        required=False,
        allow_null=True
    )

    class Meta:
        model = DefectCategory
        fields = ['name', 'code', 'work_type', 'description', 'parent_id', 'is_active']

    def validate_code(self, value):
        if DefectCategory.objects.filter(code=value).exists():
            raise serializers.ValidationError('Категория с таким кодом уже существует')
        return value


class DefectCriticalitySerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectCriticality
        fields = [
            'id', 'name', 'code', 'level', 'color', 'response_days',
            'resolution_days', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class DefectCriticalityCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectCriticality
        fields = ['name', 'code', 'level', 'color', 'response_days', 'resolution_days', 'is_active']

    def validate_code(self, value):
        if DefectCriticality.objects.filter(code=value).exists():
            raise serializers.ValidationError('Критичность с таким кодом уже существует')
        return value


class DefectStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectStatus
        fields = [
            'id', 'name', 'code', 'color', 'order', 'is_initial',
            'is_final', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class DefectStatusCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectStatus
        fields = ['name', 'code', 'color', 'order', 'is_initial', 'is_final', 'is_active']

    def validate_code(self, value):
        if DefectStatus.objects.filter(code=value).exists():
            raise serializers.ValidationError('Статус с таким кодом уже существует')
        return value

    def validate(self, data):
        if data.get('is_initial') and data.get('is_final'):
            raise serializers.ValidationError(
                'Статус не может быть одновременно начальным и конечным'
            )
        return data


class StatusTransitionSerializer(serializers.ModelSerializer):
    from_status_name = serializers.CharField(source='from_status.name', read_only=True)
    to_status_name = serializers.CharField(source='to_status.name', read_only=True)

    class Meta:
        model = StatusTransition
        fields = [
            'id', 'from_status', 'from_status_name', 'to_status', 'to_status_name',
            'allowed_roles', 'requires_comment', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ObjectShortSerializer(serializers.ModelSerializer):
    object_type_name = serializers.CharField(source='object_type.name', read_only=True)

    class Meta:
        model = Object
        fields = ['id', 'code', 'name', 'address', 'object_type_name']


class RelativeFileField(serializers.FileField):
    """
    Media URL for browser clients.

    Local storage: only a path (/media/...) so clients never get Docker-internal
    hosts like backend:8000 from build_absolute_uri.
    S3/MinIO: pass through absolute URL.
    """

    def to_representation(self, value):
        if not value:
            return None
        try:
            url = value.url
        except Exception:
            return None
        if url.startswith("http://") or url.startswith("https://"):
            return url
        return url if url.startswith("/") else f"/{url}"


class DefectMediaSerializer(serializers.ModelSerializer):
    uploaded_by = UserShortSerializer(read_only=True)
    file = RelativeFileField(read_only=True)
    thumbnail = RelativeFileField(read_only=True)

    class Meta:
        model = DefectMedia
        fields = [
            'id', 'file', 'file_type', 'file_size',
            'thumbnail', 'uploaded_by', 'uploaded_at'
        ]
        read_only_fields = ['id', 'file_size', 'uploaded_by', 'uploaded_at']


class DefectMediaUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = DefectMedia
        fields = ['file', 'file_type']


class StatusHistorySerializer(serializers.ModelSerializer):
    from_status = DefectStatusSerializer(read_only=True)
    to_status = DefectStatusSerializer(read_only=True)
    changed_by = UserShortSerializer(read_only=True)

    class Meta:
        model = StatusHistory
        fields = [
            'id', 'from_status', 'to_status', 'changed_by', 'comment', 'created_at'
        ]
        read_only_fields = ['id', 'from_status', 'to_status', 'changed_by', 'created_at']


class DefectRouteSerializer(serializers.ModelSerializer):
    responsible_user = UserShortSerializer(read_only=True)
    assigned_by = UserShortSerializer(read_only=True)

    class Meta:
        model = DefectRoute
        fields = ['id', 'responsible_user', 'assigned_at', 'assigned_by']
        read_only_fields = ['id', 'assigned_at']


class DefectSerializer(serializers.ModelSerializer):
    object = ObjectShortSerializer(read_only=True)
    category = DefectCategorySerializer(read_only=True)
    criticality = DefectCriticalitySerializer(read_only=True)
    status = DefectStatusSerializer(read_only=True)
    assigned_contractor = ContractorSerializer(read_only=True)
    created_by = UserShortSerializer(read_only=True)
    closed_by = UserShortSerializer(read_only=True)
    warranty_verified_by = UserShortSerializer(read_only=True)
    dispute_initiated_by = UserShortSerializer(read_only=True)
    dispute_resolved_by = UserShortSerializer(read_only=True)
    media = DefectMediaSerializer(many=True, read_only=True)
    media_count = serializers.SerializerMethodField()
    is_overdue = serializers.SerializerMethodField()
    is_warranty_case = serializers.SerializerMethodField()

    class Meta:
        model = Defect
        fields = [
            'id', 'code', 'object', 'category', 'criticality', 'status',
            'title', 'description', 'location', 'road_address', 'process_type',
            'is_warranty_case', 'warranty_verified_at', 'warranty_verified_by',
            'detected_at', 'response_deadline', 'resolution_deadline',
            'assigned_contractor', 'created_by', 'source_defect', 'media', 'media_count',
            'is_overdue', 'closure_initiator', 'closed_at', 'closed_by',
            'dispute_reason_text', 'dispute_initiated_at', 'dispute_initiated_by',
            'dispute_resolved_at', 'dispute_resolved_by', 'dispute_resolution_comment',
            'is_deleted', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'code', 'closure_initiator', 'closed_at', 'closed_by',
            'is_deleted', 'created_at', 'updated_at', 'is_warranty_case',
            'dispute_reason_text', 'dispute_initiated_at', 'dispute_initiated_by',
            'dispute_resolved_at', 'dispute_resolved_by', 'dispute_resolution_comment',
        ]

    def get_is_warranty_case(self, obj):
        return obj.is_warranty_case

    def get_media_count(self, obj):
        return obj.media.count()

    def get_is_overdue(self, obj):
        from datetime import date
        today = date.today()
        if obj.status.is_final:
            return False
        if obj.response_deadline and obj.response_deadline < today:
            return True
        if obj.resolution_deadline and obj.resolution_deadline < today:
            return True
        return False


class DefectListSerializer(serializers.ModelSerializer):
    object_id = serializers.UUIDField(read_only=True)
    object_code = serializers.CharField(source='object.code', read_only=True)
    object_name = serializers.CharField(source='object.name', read_only=True)
    category_id = serializers.UUIDField(read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    criticality_id = serializers.UUIDField(read_only=True)
    criticality_name = serializers.CharField(source='criticality.name', read_only=True)
    criticality_color = serializers.CharField(source='criticality.color', read_only=True)
    status_id = serializers.UUIDField(read_only=True)
    status_code = serializers.CharField(source='status.code', read_only=True)
    status_name = serializers.CharField(source='status.name', read_only=True)
    status_color = serializers.CharField(source='status.color', read_only=True)
    assigned_contractor_id = serializers.IntegerField(read_only=True, allow_null=True)
    contractor_name = serializers.CharField(
        source='assigned_contractor.name',
        read_only=True,
        allow_null=True
    )
    created_by_name = serializers.SerializerMethodField()
    media_count = serializers.IntegerField(read_only=True)
    is_overdue = serializers.SerializerMethodField()

    class Meta:
        model = Defect
        fields = [
            'id', 'code',
            'object_id', 'object_code', 'object_name',
            'category_id', 'category_name',
            'criticality_id', 'criticality_name', 'criticality_color',
            'status_id', 'status_code', 'status_name', 'status_color',
            'title', 'location', 'road_address', 'process_type', 'is_warranty_case',
            'detected_at', 'response_deadline', 'resolution_deadline',
            'assigned_contractor_id', 'contractor_name',
            'created_by_name', 'media_count', 'is_overdue', 'created_at'
        ]

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        return None

    def get_is_warranty_case(self, obj):
        return obj.is_warranty_case

    def get_is_overdue(self, obj):
        from datetime import date
        today = date.today()
        if obj.status.is_final:
            return False
        if obj.response_deadline and obj.response_deadline < today:
            return True
        if obj.resolution_deadline and obj.resolution_deadline < today:
            return True
        return False


class DefectCreateSerializer(serializers.ModelSerializer):
    object_id = serializers.PrimaryKeyRelatedField(
        queryset=Object.objects.filter(is_deleted=False),
        source='object'
    )
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCategory.objects.filter(is_active=True),
        source='category'
    )
    criticality_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCriticality.objects.filter(is_active=True),
        source='criticality'
    )
    assigned_contractor_id = serializers.PrimaryKeyRelatedField(
        queryset=Contractor.objects.filter(is_active=True),
        source='assigned_contractor',
        required=False,
        allow_null=True
    )

    class Meta:
        model = Defect
        fields = [
            'object_id', 'category_id', 'criticality_id', 'title',
            'description', 'location', 'road_address', 'process_type',
            'detected_at', 'assigned_contractor_id'
        ]
        extra_kwargs = {
            'detected_at': {'required': False},
            'road_address': {'required': True},
            'process_type': {'required': False},
        }

    def validate_road_address(self, value):
        if value is None or value == {}:
            raise serializers.ValidationError('Дорожная привязка обязательна при создании дефекта')
        try:
            return validate_road_address(value, required=True)
        except ValueError as e:
            raise serializers.ValidationError(str(e))

    def validate(self, data):
        if not data.get('detected_at'):
            from datetime import date
            data['detected_at'] = date.today()
        if data.get('process_type') == Defect.ProcessType.WARRANTY:
            obj = data.get('object')
            if obj and obj.warranty_start_date and obj.warranty_end_date:
                det = data['detected_at']
                if not (obj.warranty_start_date <= det <= obj.warranty_end_date):
                    raise serializers.ValidationError({
                        'detected_at': 'Дата обнаружения должна быть в гарантийном периоде объекта'
                    })
        return data


class DefectUpdateSerializer(serializers.ModelSerializer):
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCategory.objects.filter(is_active=True),
        source='category',
        required=False
    )
    criticality_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCriticality.objects.filter(is_active=True),
        source='criticality',
        required=False
    )
    assigned_contractor_id = serializers.PrimaryKeyRelatedField(
        queryset=Contractor.objects.filter(is_active=True),
        source='assigned_contractor',
        required=False,
        allow_null=True
    )

    class Meta:
        model = Defect
        fields = [
            'category_id', 'criticality_id', 'title', 'description',
            'location', 'road_address', 'process_type', 'detected_at',
            'response_deadline', 'resolution_deadline', 'assigned_contractor_id'
        ]
        extra_kwargs = {'road_address': {'required': False}, 'process_type': {'required': False}}

    def validate_road_address(self, value):
        if value is None or value == {}:
            return value if value is not None else {}
        try:
            return validate_road_address(value, required=False)
        except ValueError as e:
            raise serializers.ValidationError(str(e))

    def validate(self, data):
        if data.get('process_type') == Defect.ProcessType.WARRANTY:
            obj = self.instance.object if self.instance else data.get('object')
            det = data.get('detected_at') or (self.instance.detected_at if self.instance else None)
            if obj and det and obj.warranty_start_date and obj.warranty_end_date:
                if not (obj.warranty_start_date <= det <= obj.warranty_end_date):
                    raise serializers.ValidationError({
                        'detected_at': 'Дата обнаружения должна быть в гарантийном периоде объекта'
                    })
        return data


class ChangeStatusSerializer(serializers.Serializer):
    status_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectStatus.objects.filter(is_active=True),
        source='status'
    )
    comment = serializers.CharField(required=False, allow_blank=True, default='')


class DefectGroupSerializer(serializers.ModelSerializer):
    defects = DefectListSerializer(many=True, read_only=True)
    created_by = UserShortSerializer(read_only=True)
    defects_count = serializers.SerializerMethodField()

    class Meta:
        model = DefectGroup
        fields = [
            'id', 'name', 'defects', 'defects_count', 'created_by', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']

    def get_defects_count(self, obj):
        return obj.defects.count()


class DefectGroupCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    defect_ids = serializers.ListField(
        child=serializers.UUIDField(),
        min_length=1
    )


class DefectTemplateSerializer(serializers.ModelSerializer):
    category = DefectCategorySerializer(read_only=True)
    criticality = DefectCriticalitySerializer(read_only=True)
    created_by = UserShortSerializer(read_only=True)

    class Meta:
        model = DefectTemplate
        fields = [
            'id', 'name', 'category', 'criticality', 'title',
            'description', 'is_active', 'created_by', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']


class DefectTemplateCreateSerializer(serializers.ModelSerializer):
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCategory.objects.filter(is_active=True),
        source='category',
        required=False,
        allow_null=True
    )
    criticality_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCriticality.objects.filter(is_active=True),
        source='criticality',
        required=False,
        allow_null=True
    )

    class Meta:
        model = DefectTemplate
        fields = [
            'name', 'category_id', 'criticality_id', 'title', 'description', 'is_active'
        ]


class DefectFromTemplateSerializer(serializers.Serializer):
    object_id = serializers.PrimaryKeyRelatedField(
        queryset=Object.objects.filter(is_deleted=False),
        source='object'
    )
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCategory.objects.filter(is_active=True),
        source='category',
        required=False,
        allow_null=True
    )
    criticality_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCriticality.objects.filter(is_active=True),
        source='criticality',
        required=False,
        allow_null=True
    )
    location = serializers.CharField(required=False, allow_blank=True, default='')
    road_address = serializers.JSONField(required=True)
    process_type = serializers.ChoiceField(
        choices=Defect.ProcessType.choices,
        required=False,
        default=Defect.ProcessType.STANDARD
    )
    detected_at = serializers.DateField(required=False)

    def validate_road_address(self, value):
        if value is None or value == {}:
            raise serializers.ValidationError('Дорожная привязка обязательна при создании дефекта')
        try:
            return validate_road_address(value, required=True)
        except ValueError as e:
            raise serializers.ValidationError(str(e))


class DisputeSerializer(serializers.Serializer):
    reason = serializers.CharField(min_length=10)


class ResolveDefectDisputeSerializer(serializers.Serializer):
    outcome = serializers.ChoiceField(choices=['return_to_work', 'reject'])
    resolution = serializers.CharField(min_length=3)


class RejectSerializer(serializers.Serializer):
    comment = serializers.CharField(min_length=10)


class DuplicateCheckSerializer(serializers.Serializer):
    object_id = serializers.PrimaryKeyRelatedField(
        queryset=Object.objects.filter(is_deleted=False)
    )
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=DefectCategory.objects.filter(is_active=True)
    )
    location = serializers.CharField(required=False, allow_blank=True, default='')


class AssignContractorSerializer(serializers.Serializer):
    contractor_id = serializers.PrimaryKeyRelatedField(
        queryset=Contractor.objects.filter(is_active=True),
        source='contractor'
    )
