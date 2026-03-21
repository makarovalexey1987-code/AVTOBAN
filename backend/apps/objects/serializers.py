from rest_framework import serializers
from django.contrib.auth import get_user_model

from apps.core.utils import validate_road_address
from .models import ObjectType, Contractor, Object, ObjectContractor, ObjectChangeLog

User = get_user_model()


class ObjectTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ObjectType
        fields = ['id', 'name', 'description', 'is_active']
        read_only_fields = ['id']


class ContractorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contractor
        fields = [
            'id', 'name', 'inn', 'contact_person', 'contact_email',
            'contact_phone', 'address', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ContractorCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contractor
        fields = [
            'name', 'inn', 'contact_person', 'contact_email',
            'contact_phone', 'address', 'is_active'
        ]

    def validate_inn(self, value):
        if not value.isdigit():
            raise serializers.ValidationError('ИНН должен содержать только цифры')
        if len(value) not in [10, 12]:
            raise serializers.ValidationError('ИНН должен содержать 10 или 12 цифр')
        return value


class UserShortSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'email']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class ObjectContractorSerializer(serializers.ModelSerializer):
    contractor = ContractorSerializer(read_only=True)
    contractor_id = serializers.PrimaryKeyRelatedField(
        queryset=Contractor.objects.all(),
        source='contractor',
        write_only=True
    )

    class Meta:
        model = ObjectContractor
        fields = [
            'id', 'contractor', 'contractor_id', 'work_type', 'road_zone',
            'contract_number', 'contract_date', 'warranty_start_date',
            'warranty_end_date', 'is_active'
        ]
        read_only_fields = ['id']


class ObjectContractorCreateSerializer(serializers.ModelSerializer):
    contractor_id = serializers.PrimaryKeyRelatedField(
        queryset=Contractor.objects.all(),
        source='contractor'
    )

    class Meta:
        model = ObjectContractor
        fields = [
            'contractor_id', 'work_type', 'road_zone', 'contract_number',
            'contract_date', 'warranty_start_date', 'warranty_end_date'
        ]


class ObjectChangeLogSerializer(serializers.ModelSerializer):
    user = UserShortSerializer(read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)

    class Meta:
        model = ObjectChangeLog
        fields = ['id', 'user', 'action', 'action_display', 'changes', 'created_at']
        read_only_fields = ['id', 'user', 'action', 'changes', 'created_at']


REQUIRED_FIELDS_FOR_ACTIVATION = ['name', 'code', 'object_type', 'address']


def get_missing_required_fields(obj) -> list:
    """Возвращает список кодов обязательных полей, не заполненных для активации."""
    missing = []
    for field in REQUIRED_FIELDS_FOR_ACTIVATION:
        value = getattr(obj, field, None)
        if value is None or (isinstance(value, str) and not (value or '').strip()):
            missing.append(field)
    return missing


class ObjectSerializer(serializers.ModelSerializer):
    object_type = ObjectTypeSerializer(read_only=True)
    responsible_user = UserShortSerializer(read_only=True)
    contractors = serializers.SerializerMethodField()
    missing_required_fields = serializers.SerializerMethodField()

    class Meta:
        model = Object
        fields = [
            'id', 'status', 'name', 'code', 'object_type', 'address', 'road_address',
            'description', 'passport_data', 'warranty_start_date', 'warranty_end_date',
            'responsible_user', 'is_active', 'is_deleted', 'created_at',
            'updated_at', 'deleted_at', 'contractors', 'missing_required_fields'
        ]
        read_only_fields = [
            'id', 'status', 'is_deleted', 'created_at', 'updated_at', 'deleted_at'
        ]

    def get_contractors(self, obj):
        active_contractors = obj.object_contractors.filter(is_active=True).select_related('contractor')
        return ObjectContractorSerializer(active_contractors, many=True).data

    def get_missing_required_fields(self, obj):
        if getattr(obj, 'status', None) != Object.Status.DRAFT:
            return []
        return get_missing_required_fields(obj)


class ObjectListSerializer(serializers.ModelSerializer):
    object_type_name = serializers.CharField(source='object_type.name', read_only=True, allow_null=True)
    responsible_user_name = serializers.SerializerMethodField()
    contractors_count = serializers.SerializerMethodField()

    class Meta:
        model = Object
        fields = [
            'id', 'status', 'name', 'code', 'object_type_name', 'address',
            'road_address', 'warranty_end_date', 'responsible_user_name',
            'is_active', 'contractors_count', 'created_at'
        ]

    def get_responsible_user_name(self, obj):
        if obj.responsible_user:
            return obj.responsible_user.get_full_name() or obj.responsible_user.username
        return None

    def get_contractors_count(self, obj):
        return obj.object_contractors.filter(is_active=True).count()


class ObjectCreateSerializer(serializers.ModelSerializer):
    object_type_id = serializers.PrimaryKeyRelatedField(
        queryset=ObjectType.objects.all(),
        source='object_type',
        required=True
    )
    responsible_user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='responsible_user',
        required=False,
        allow_null=True
    )

    class Meta:
        model = Object
        fields = [
            'id', 'name', 'code', 'object_type_id', 'address', 'road_address',
            'description', 'passport_data', 'warranty_start_date', 'warranty_end_date',
            'responsible_user_id', 'is_active'
        ]
        read_only_fields = ['id']
        extra_kwargs = {'road_address': {'required': False}}

    def validate_road_address(self, value):
        if value is None or value == {}:
            return {}
        try:
            return validate_road_address(value, required=False)
        except ValueError as e:
            raise serializers.ValidationError(str(e))

    def validate_code(self, value):
        if value and Object.objects.filter(code=value).exists():
            raise serializers.ValidationError('Объект с таким кодом уже существует')
        return value or None

    def validate(self, data):
        warranty_start = data.get('warranty_start_date')
        warranty_end = data.get('warranty_end_date')

        if warranty_start and warranty_end and warranty_start > warranty_end:
            raise serializers.ValidationError({
                'warranty_end_date': 'Дата окончания гарантии не может быть раньше даты начала'
            })

        return data

    def create(self, validated_data):
        validated_data.setdefault('status', Object.Status.DRAFT)
        return super().create(validated_data)


class ObjectUpdateSerializer(serializers.ModelSerializer):
    object_type_id = serializers.PrimaryKeyRelatedField(
        queryset=ObjectType.objects.all(),
        source='object_type',
        required=False
    )
    responsible_user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='responsible_user',
        required=False,
        allow_null=True
    )

    class Meta:
        model = Object
        fields = [
            'name', 'code', 'object_type_id', 'address', 'road_address',
            'description', 'passport_data', 'warranty_start_date', 'warranty_end_date',
            'responsible_user_id', 'is_active'
        ]
        extra_kwargs = {'road_address': {'required': False}}

    def validate_road_address(self, value):
        if value is None or value == {}:
            return value if value is not None else {}
        try:
            return validate_road_address(value, required=False)
        except ValueError as e:
            raise serializers.ValidationError(str(e))

    def validate_code(self, value):
        instance = self.instance
        if Object.objects.filter(code=value).exclude(id=instance.id).exists():
            raise serializers.ValidationError('Объект с таким кодом уже существует')
        return value

    def validate(self, data):
        warranty_start = data.get('warranty_start_date', self.instance.warranty_start_date)
        warranty_end = data.get('warranty_end_date', self.instance.warranty_end_date)

        if warranty_start and warranty_end and warranty_start > warranty_end:
            raise serializers.ValidationError({
                'warranty_end_date': 'Дата окончания гарантии не может быть раньше даты начала'
            })

        return data


class ObjectDefectHistorySerializer(serializers.Serializer):
    """Компактный сериализатор элемента истории проблем по объекту."""
    id = serializers.CharField(required=False, allow_null=True)
    code = serializers.CharField()
    title = serializers.CharField()
    category = serializers.DictField(allow_null=True)
    status = serializers.DictField(allow_null=True)
    detected_at = serializers.DateField()
    resolution_deadline = serializers.DateField(allow_null=True)
    outcome = serializers.CharField(allow_null=True, required=False)


class ObjectExportSerializer(serializers.Serializer):
    format = serializers.ChoiceField(choices=['json', 'csv', 'xlsx'], default='json')
