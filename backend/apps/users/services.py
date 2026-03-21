from typing import Optional, List, Dict, Any

from django.contrib.auth.hashers import make_password
from django.db import transaction
from django.utils import timezone

from .models import User, Role, UserRole, UserObjectAccess


class UserService:
    @staticmethod
    @transaction.atomic
    def create_user(data: Dict[str, Any]) -> User:
        password = data.pop('password', None)
        user = User(**data)
        if password:
            user.password = make_password(password)
        user.save()
        return user

    @staticmethod
    @transaction.atomic
    def update_user(user: User, data: Dict[str, Any]) -> User:
        password = data.pop('password', None)
        for field, value in data.items():
            setattr(user, field, value)
        if password:
            user.password = make_password(password)
        user.save()
        return user

    @staticmethod
    @transaction.atomic
    def assign_role(
        user: User,
        role: Role,
        assigned_by: Optional[User] = None
    ) -> UserRole:
        user_role, created = UserRole.objects.get_or_create(
            user=user,
            role=role,
            defaults={'assigned_by': assigned_by}
        )
        if not created and assigned_by:
            user_role.assigned_by = assigned_by
            user_role.assigned_at = timezone.now()
            user_role.save()
        return user_role

    @staticmethod
    @transaction.atomic
    def revoke_role(user: User, role: Role) -> bool:
        deleted, _ = UserRole.objects.filter(user=user, role=role).delete()
        return deleted > 0

    @staticmethod
    def get_user_permissions(user: User) -> List[str]:
        permissions = set()
        user_roles = UserRole.objects.filter(user=user).select_related('role')
        for user_role in user_roles:
            role_permissions = user_role.role.permissions or []
            permissions.update(role_permissions)
        return list(permissions)

    @staticmethod
    def get_user_roles(user: User) -> List[str]:
        return list(
            UserRole.objects.filter(user=user)
            .values_list('role__name', flat=True)
        )

    @staticmethod
    def check_object_access(
        user: User,
        object_id: int,
        access_type: str
    ) -> bool:
        access_hierarchy = {
            UserObjectAccess.AccessType.VIEW: [
                UserObjectAccess.AccessType.VIEW,
                UserObjectAccess.AccessType.EDIT,
                UserObjectAccess.AccessType.MANAGE
            ],
            UserObjectAccess.AccessType.EDIT: [
                UserObjectAccess.AccessType.EDIT,
                UserObjectAccess.AccessType.MANAGE
            ],
            UserObjectAccess.AccessType.MANAGE: [
                UserObjectAccess.AccessType.MANAGE
            ]
        }
        allowed_types = access_hierarchy.get(access_type, [access_type])
        return UserObjectAccess.objects.filter(
            user=user,
            object_id=object_id,
            access_type__in=allowed_types
        ).exists()

    @staticmethod
    @transaction.atomic
    def grant_object_access(
        user: User,
        object_id: int,
        access_type: str,
        granted_by: Optional[User] = None
    ) -> UserObjectAccess:
        access, created = UserObjectAccess.objects.get_or_create(
            user=user,
            object_id=object_id,
            access_type=access_type,
            defaults={'granted_by': granted_by}
        )
        return access

    @staticmethod
    @transaction.atomic
    def revoke_object_access(
        user: User,
        object_id: int,
        access_type: Optional[str] = None
    ) -> bool:
        queryset = UserObjectAccess.objects.filter(
            user=user,
            object_id=object_id
        )
        if access_type:
            queryset = queryset.filter(access_type=access_type)
        deleted, _ = queryset.delete()
        return deleted > 0

    @staticmethod
    def has_role(user: User, role_name: str) -> bool:
        return UserRole.objects.filter(
            user=user,
            role__name=role_name
        ).exists()

    @staticmethod
    def has_any_role(user: User, role_names: List[str]) -> bool:
        return UserRole.objects.filter(
            user=user,
            role__name__in=role_names
        ).exists()
