from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User, Role, UserRole, UserObjectAccess


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = [
        'email', 'username', 'first_name', 'last_name',
        'is_active', 'is_verified', 'created_at'
    ]
    list_filter = ['is_active', 'is_verified', 'is_staff', 'is_superuser']
    search_fields = ['email', 'username', 'first_name', 'last_name']
    ordering = ['-created_at']

    fieldsets = BaseUserAdmin.fieldsets + (
        ('Дополнительная информация', {
            'fields': ('phone', 'position', 'organization', 'is_verified')
        }),
    )

    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Дополнительная информация', {
            'fields': ('email', 'phone', 'position', 'organization')
        }),
    )


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ['name', 'description']
    search_fields = ['name', 'description']


@admin.register(UserRole)
class UserRoleAdmin(admin.ModelAdmin):
    list_display = ['user', 'role', 'assigned_at', 'assigned_by']
    list_filter = ['role']
    search_fields = ['user__email', 'user__username']
    raw_id_fields = ['user', 'assigned_by']


@admin.register(UserObjectAccess)
class UserObjectAccessAdmin(admin.ModelAdmin):
    list_display = ['user', 'object_id', 'access_type', 'granted_at', 'granted_by']
    list_filter = ['access_type']
    search_fields = ['user__email', 'user__username']
    raw_id_fields = ['user', 'granted_by']
