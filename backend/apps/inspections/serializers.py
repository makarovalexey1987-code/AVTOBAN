from rest_framework import serializers
from django.contrib.auth import get_user_model

from apps.core.utils import validate_road_address
from apps.defects.models import DefectMedia
from .models import (
    InspectionStatus,
    InspectionTypeCatalog,
    Inspection,
    InspectionParticipant,
    InspectionDefect,
    InspectionMedia,
    InspectionAct,
)
from apps.objects.models import Object, Contractor

User = get_user_model()


class UserShortSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'email']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class ContractorShortSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contractor
        fields = ['id', 'name', 'inn', 'contact_person']


class ObjectShortSerializer(serializers.ModelSerializer):
    class Meta:
        model = Object
        fields = ['id', 'code', 'name', 'address']


class InspectionStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = InspectionStatus
        fields = ['id', 'name', 'code', 'color', 'order', 'is_active']
        read_only_fields = ['id']


class InspectionParticipantSerializer(serializers.ModelSerializer):
    user = UserShortSerializer(read_only=True)
    contractor = ContractorShortSerializer(read_only=True)
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    confirmation_status_display = serializers.CharField(
        source='get_confirmation_status_display',
        read_only=True
    )

    class Meta:
        model = InspectionParticipant
        fields = [
            'id', 'user', 'contractor', 'role', 'role_display',
            'invited_at', 'invitation_deadline', 'confirmed_at',
            'confirmation_status', 'confirmation_status_display',
            'attended', 'notes'
        ]
        read_only_fields = ['id', 'invited_at', 'confirmed_at']


class InspectionParticipantCreateSerializer(serializers.ModelSerializer):
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='user',
        required=False,
        allow_null=True
    )
    contractor_id = serializers.PrimaryKeyRelatedField(
        queryset=Contractor.objects.all(),
        source='contractor',
        required=False,
        allow_null=True
    )

    class Meta:
        model = InspectionParticipant
        fields = [
            'user_id', 'contractor_id', 'role',
            'invitation_deadline', 'notes'
        ]

    def validate(self, data):
        if not data.get('user') and not data.get('contractor'):
            raise serializers.ValidationError(
                'Необходимо указать пользователя или подрядчика'
            )
        return data


class InspectionDefectSerializer(serializers.ModelSerializer):
    defect_id = serializers.UUIDField(source='defect.id', read_only=True)
    defect_code = serializers.CharField(source='defect.code', read_only=True)
    defect_title = serializers.CharField(source='defect.title', read_only=True)
    defect = serializers.SerializerMethodField()
    status_before_name = serializers.CharField(
        source='status_before.name',
        read_only=True,
        allow_null=True
    )
    status_after_name = serializers.CharField(
        source='status_after.name',
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = InspectionDefect
        fields = [
            'id', 'defect_id', 'defect_code', 'defect_title', 'defect',
            'added_at', 'status_before', 'status_before_name',
            'status_after', 'status_after_name', 'notes'
        ]
        read_only_fields = ['id', 'added_at']

    def get_defect(self, obj):
        d = obj.defect
        status = d.status
        return {
            'id': str(d.id),
            'code': d.code,
            'title': d.title,
            'status': {
                'id': str(status.id),
                'name': status.name,
                'code': status.code,
                'color': status.color or '#6B7280',
            } if status else None,
        }


class InspectionDefectCreateSerializer(serializers.Serializer):
    defect_id = serializers.UUIDField()
    notes = serializers.CharField(required=False, allow_blank=True, default='')


class RelativeFileField(serializers.FileField):
    """FileField that returns relative URL instead of absolute."""
    def to_representation(self, value):
        if not value:
            return None
        try:
            return value.url
        except Exception:
            return None


class InspectionMediaSerializer(serializers.ModelSerializer):
    uploaded_by = UserShortSerializer(read_only=True)
    file_type_display = serializers.CharField(source='get_file_type_display', read_only=True)
    file = RelativeFileField(read_only=True)
    thumbnail = RelativeFileField(read_only=True)

    class Meta:
        model = InspectionMedia
        fields = [
            'id', 'file', 'file_type', 'file_type_display',
            'file_size', 'thumbnail', 'description',
            'uploaded_by', 'uploaded_at',
        ]
        read_only_fields = ['id', 'file_size', 'uploaded_at', 'uploaded_by']


class InspectionMediaWithSourceSerializer(InspectionMediaSerializer):
    """Ответ POST /media и единый формат строки осмотра: source/storage + поля InspectionMedia."""

    source = serializers.SerializerMethodField()
    storage = serializers.SerializerMethodField()

    class Meta(InspectionMediaSerializer.Meta):
        fields = [
            'source', 'storage',
            'id', 'file', 'file_type', 'file_type_display',
            'file_size', 'thumbnail', 'description',
            'uploaded_by', 'uploaded_at',
        ]

    def get_source(self, obj):
        return 'inspection'

    def get_storage(self, obj):
        return 'inspection'


class DefectMediaInspectionListSerializer(serializers.ModelSerializer):
    """Медиа дефектов, связанных с осмотром через InspectionDefect (единый список GET /media)."""

    uploaded_by = UserShortSerializer(read_only=True)
    file_type_display = serializers.CharField(source='get_file_type_display', read_only=True)
    file = RelativeFileField(read_only=True)
    thumbnail = RelativeFileField(read_only=True)
    source = serializers.SerializerMethodField()
    storage = serializers.SerializerMethodField()
    defect_id = serializers.UUIDField(source='defect.id', read_only=True)
    defect_code = serializers.CharField(source='defect.code', read_only=True)
    defect_title = serializers.CharField(source='defect.title', read_only=True)
    description = serializers.SerializerMethodField()

    class Meta:
        model = DefectMedia
        fields = [
            'source', 'storage',
            'id', 'defect_id', 'defect_code', 'defect_title',
            'file', 'file_type', 'file_type_display',
            'file_size', 'thumbnail', 'description',
            'uploaded_by', 'uploaded_at',
        ]
        read_only_fields = [
            'source', 'storage', 'id', 'defect_id', 'defect_code', 'defect_title',
            'file', 'file_type', 'file_type_display', 'file_size', 'thumbnail',
            'description', 'uploaded_by', 'uploaded_at',
        ]

    def get_source(self, obj):
        return 'defect'

    def get_storage(self, obj):
        return 'defect'

    def get_description(self, obj):
        return None


class InspectionMediaCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = InspectionMedia
        fields = ['file', 'file_type', 'description']


class InspectionActSerializer(serializers.ModelSerializer):
    generated_by = UserShortSerializer(read_only=True)
    file = RelativeFileField(read_only=True)

    class Meta:
        model = InspectionAct
        fields = [
            'id', 'act_number', 'act_date', 'file',
            'generated_at', 'generated_by'
        ]
        read_only_fields = ['id', 'act_number', 'generated_at', 'generated_by']


class InspectionSerializer(serializers.ModelSerializer):
    object = ObjectShortSerializer(read_only=True)
    status = InspectionStatusSerializer(read_only=True)
    created_by = UserShortSerializer(read_only=True)
    completed_by = UserShortSerializer(read_only=True)
    participants = InspectionParticipantSerializer(many=True, read_only=True)
    participants_count = serializers.SerializerMethodField()
    defects = serializers.SerializerMethodField()
    defects_count = serializers.SerializerMethodField()
    media_count = serializers.SerializerMethodField()
    has_act = serializers.SerializerMethodField()
    act = serializers.SerializerMethodField()

    class Meta:
        model = Inspection
        fields = [
            'id', 'code', 'object', 'status', 'title', 'description',
            'inspection_type',
            'planned_date', 'planned_time', 'actual_start', 'actual_end',
            'location', 'road_address', 'created_by', 'completed_by',
            'result_summary', 'is_deleted', 'created_at', 'updated_at',
            'participants', 'participants_count', 'defects', 'defects_count',
            'media_count', 'has_act', 'act'
        ]
        read_only_fields = [
            'id', 'code', 'is_deleted', 'created_at', 'updated_at',
            'actual_start', 'actual_end', 'completed_by'
        ]

    def get_participants_count(self, obj):
        return obj.participants.count()

    def get_defects(self, obj):
        from .repositories import InspectionDefectRepository
        defects = InspectionDefectRepository.get_by_inspection(obj)
        return InspectionDefectSerializer(defects, many=True).data

    def get_defects_count(self, obj):
        return obj.inspection_defects.count()

    def get_media_count(self, obj):
        im = getattr(obj, '_inspection_media_count', None)
        dm = getattr(obj, '_defect_media_count', None)
        if im is not None and dm is not None:
            return im + dm
        return (
            obj.media.count()
            + DefectMedia.objects.filter(defect__inspection_defects__inspection=obj).count()
        )

    def get_has_act(self, obj):
        try:
            obj.act
        except InspectionAct.DoesNotExist:
            return False
        return True

    def get_act(self, obj):
        try:
            act_instance = obj.act
        except InspectionAct.DoesNotExist:
            return None
        return InspectionActSerializer(act_instance, context=self.context).data


class InspectionListSerializer(serializers.ModelSerializer):
    object_code = serializers.CharField(source='object.code', read_only=True)
    object_name = serializers.CharField(source='object.name', read_only=True)
    status_name = serializers.CharField(source='status.name', read_only=True)
    status_color = serializers.CharField(source='status.color', read_only=True)
    created_by_name = serializers.SerializerMethodField()
    participants_count = serializers.SerializerMethodField()

    class Meta:
        model = Inspection
        fields = [
            'id', 'code', 'title', 'object_code', 'object_name',
            'status_name', 'status_color', 'inspection_type', 'planned_date', 'planned_time',
            'location', 'road_address', 'created_by_name', 'participants_count',
            'created_at'
        ]

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        return None

    def get_participants_count(self, obj):
        return obj.participants.count()


class InspectionCreateSerializer(serializers.ModelSerializer):
    object_id = serializers.PrimaryKeyRelatedField(
        queryset=Object.objects.filter(is_deleted=False),
        source='object'
    )
    status_id = serializers.PrimaryKeyRelatedField(
        queryset=InspectionStatus.objects.filter(is_active=True),
        source='status',
        required=False
    )

    class Meta:
        model = Inspection
        fields = [
            'object_id', 'status_id', 'title', 'description',
            'inspection_type', 'planned_date', 'planned_time', 'location', 'road_address'
        ]
        extra_kwargs = {'road_address': {'required': True}, 'inspection_type': {'required': False}}

    def validate_inspection_type(self, value):
        if not InspectionTypeCatalog.objects.filter(code=value, is_active=True).exists():
            raise serializers.ValidationError('Неизвестный или неактивный тип осмотра.')
        return value

    def validate_road_address(self, value):
        if value is None or value == {}:
            raise serializers.ValidationError('Дорожная привязка обязательна для осмотра')
        try:
            return validate_road_address(value, required=True)
        except ValueError as e:
            raise serializers.ValidationError(str(e))

    def validate_planned_date(self, value):
        from django.utils import timezone
        if value < timezone.now().date():
            raise serializers.ValidationError(
                'Дата осмотра не может быть в прошлом'
            )
        return value


class InspectionUpdateSerializer(serializers.ModelSerializer):
    object_id = serializers.PrimaryKeyRelatedField(
        queryset=Object.objects.filter(is_deleted=False),
        source='object',
        required=False
    )
    status_id = serializers.PrimaryKeyRelatedField(
        queryset=InspectionStatus.objects.filter(is_active=True),
        source='status',
        required=False
    )

    class Meta:
        model = Inspection
        fields = [
            'object_id', 'status_id', 'title', 'description',
            'inspection_type', 'planned_date', 'planned_time', 'location', 'road_address'
        ]
        extra_kwargs = {'road_address': {'required': False}, 'inspection_type': {'required': False}}

    def validate_inspection_type(self, value):
        if not InspectionTypeCatalog.objects.filter(code=value, is_active=True).exists():
            raise serializers.ValidationError('Неизвестный или неактивный тип осмотра.')
        return value

    def validate_road_address(self, value):
        if value is None or value == {}:
            return value if value is not None else {}
        try:
            return validate_road_address(value, required=False)
        except ValueError as e:
            raise serializers.ValidationError(str(e))


class ConfirmParticipationSerializer(serializers.Serializer):
    notes = serializers.CharField(required=False, allow_blank=True, default='')


class DeclineParticipationSerializer(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True, default='')


class CancelInspectionSerializer(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True, default='')


class CompleteInspectionSerializer(serializers.Serializer):
    result_summary = serializers.CharField(required=False, allow_blank=True, default='')
