from rest_framework.permissions import BasePermission

from .models import Role, UserObjectAccess
from .services import UserService


class IsAdmin(BasePermission):
    message = 'Доступ разрешен только администраторам.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return UserService.has_role(request.user, Role.RoleName.ADMIN)


class IsInspector(BasePermission):
    message = 'Доступ разрешен инспекторам и администраторам.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return UserService.has_any_role(
            request.user,
            [Role.RoleName.ADMIN, Role.RoleName.INSPECTOR]
        )


class IsController(BasePermission):
    message = 'Доступ разрешен контролерам, инспекторам и администраторам.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return UserService.has_any_role(
            request.user,
            [
                Role.RoleName.ADMIN,
                Role.RoleName.INSPECTOR,
                Role.RoleName.CONTROLLER
            ]
        )


class IsContractor(BasePermission):
    message = 'Доступ разрешен подрядчикам.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return UserService.has_role(request.user, Role.RoleName.CONTRACTOR)


class IsObjectResponsible(BasePermission):
    message = 'Доступ разрешен ответственным по объекту.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return UserService.has_role(
            request.user,
            Role.RoleName.OBJECT_RESPONSIBLE
        )


class HasObjectAccess(BasePermission):
    message = 'Нет доступа к данному объекту.'

    def __init__(self, access_type=UserObjectAccess.AccessType.VIEW):
        self.access_type = access_type

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return True

    def has_object_permission(self, request, view, obj):
        if UserService.has_role(request.user, Role.RoleName.ADMIN):
            return True

        object_id = getattr(obj, 'id', None) or getattr(obj, 'object_id', None)
        if not object_id:
            return False

        return UserService.check_object_access(
            request.user,
            object_id,
            self.access_type
        )


class HasObjectViewAccess(HasObjectAccess):
    def __init__(self):
        super().__init__(UserObjectAccess.AccessType.VIEW)


class HasObjectEditAccess(HasObjectAccess):
    def __init__(self):
        super().__init__(UserObjectAccess.AccessType.EDIT)


class HasObjectManageAccess(HasObjectAccess):
    def __init__(self):
        super().__init__(UserObjectAccess.AccessType.MANAGE)
