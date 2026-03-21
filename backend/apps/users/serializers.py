from django.contrib.auth import authenticate
from rest_framework import serializers

from .models import User, Role, UserRole, UserObjectAccess


class RoleSerializer(serializers.ModelSerializer):
    name_display = serializers.CharField(source='get_name_display', read_only=True)

    class Meta:
        model = Role
        fields = ['id', 'name', 'name_display', 'description', 'permissions']
        read_only_fields = ['id']


class UserRoleSerializer(serializers.ModelSerializer):
    role = RoleSerializer(read_only=True)
    assigned_by_email = serializers.EmailField(
        source='assigned_by.email',
        read_only=True
    )

    class Meta:
        model = UserRole
        fields = ['id', 'role', 'assigned_at', 'assigned_by_email']


class UserObjectAccessSerializer(serializers.ModelSerializer):
    access_type_display = serializers.CharField(
        source='get_access_type_display',
        read_only=True
    )

    class Meta:
        model = UserObjectAccess
        fields = [
            'id', 'object_id', 'access_type',
            'access_type_display', 'granted_at'
        ]


class UserSerializer(serializers.ModelSerializer):
    roles = serializers.SerializerMethodField()
    object_accesses = UserObjectAccessSerializer(many=True, read_only=True)
    fullName = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()
    contractorId = serializers.SerializerMethodField()
    organization = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'fullName', 'role', 'contractorId',
            'phone', 'position', 'organization',
            'is_active', 'is_verified',
            'created_at', 'updated_at',
            'roles', 'object_accesses'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_organization(self, obj):
        text = (obj.organization or '').strip()
        if text:
            return text
        if obj.contractor_id:
            contractor = getattr(obj, 'contractor', None)
            if contractor is not None:
                return contractor.name
        return None

    def get_roles(self, obj):
        user_roles = obj.user_roles.select_related('role').all()
        return UserRoleSerializer(user_roles, many=True).data

    def get_fullName(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()

    def get_role(self, obj):
        user_role = obj.user_roles.select_related('role').first()
        return user_role.role.name if user_role else None

    def get_contractorId(self, obj):
        user_role = obj.user_roles.select_related('role').first()
        if user_role and user_role.role.name == 'CONTRACTOR':
            return obj.contractor_id
        return None


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'email', 'username', 'password', 'password_confirm',
            'first_name', 'last_name', 'phone', 'position', 'organization'
        ]

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                'Пользователь с таким email уже существует.'
            )
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('password_confirm'):
            raise serializers.ValidationError({
                'password_confirm': 'Пароли не совпадают.'
            })
        return attrs

    def create(self, validated_data):
        from .services import UserService
        return UserService.create_user(validated_data)


class UserUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        required=False
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=False
    )

    class Meta:
        model = User
        fields = [
            'username', 'first_name', 'last_name',
            'phone', 'position', 'organization',
            'password', 'password_confirm'
        ]

    def validate(self, attrs):
        password = attrs.get('password')
        password_confirm = attrs.pop('password_confirm', None)
        if password and password != password_confirm:
            raise serializers.ValidationError({
                'password_confirm': 'Пароли не совпадают.'
            })
        return attrs

    def update(self, instance, validated_data):
        from .services import UserService
        return UserService.update_user(instance, validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        user = authenticate(
            request=self.context.get('request'),
            username=email,
            password=password
        )

        if not user:
            raise serializers.ValidationError(
                'Неверный email или пароль.'
            )

        if not user.is_active:
            raise serializers.ValidationError(
                'Учетная запись деактивирована.'
            )

        attrs['user'] = user
        return attrs


class TokenRefreshSerializer(serializers.Serializer):
    pass


class AssignRoleSerializer(serializers.Serializer):
    role_id = serializers.IntegerField()

    def validate_role_id(self, value):
        if not Role.objects.filter(id=value).exists():
            raise serializers.ValidationError('Роль не найдена.')
        return value


class GrantObjectAccessSerializer(serializers.Serializer):
    object_id = serializers.IntegerField()
    access_type = serializers.ChoiceField(
        choices=UserObjectAccess.AccessType.choices
    )
