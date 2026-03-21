from django.contrib import admin
from .models import AuditLog, ImportJob, ExportJob, SystemSetting, DeadlineConfig


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['created_at', 'user', 'action', 'entity_type', 'entity_repr', 'ip_address']
    list_filter = ['action', 'entity_type', 'created_at']
    search_fields = ['entity_repr', 'user__email', 'ip_address']
    readonly_fields = [
        'id', 'user', 'action', 'entity_type', 'entity_id', 'entity_repr',
        'changes', 'ip_address', 'user_agent', 'created_at'
    ]
    ordering = ['-created_at']
    date_hierarchy = 'created_at'

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(ImportJob)
class ImportJobAdmin(admin.ModelAdmin):
    list_display = ['code', 'import_type', 'status', 'total_rows', 'success_rows', 'error_rows', 'created_by', 'created_at']
    list_filter = ['import_type', 'status', 'created_at']
    search_fields = ['code', 'file_name', 'created_by__email']
    readonly_fields = [
        'id', 'code', 'total_rows', 'processed_rows', 'success_rows',
        'error_rows', 'errors', 'created_at', 'started_at', 'completed_at'
    ]
    ordering = ['-created_at']
    date_hierarchy = 'created_at'


@admin.register(ExportJob)
class ExportJobAdmin(admin.ModelAdmin):
    list_display = ['code', 'export_type', 'format', 'status', 'file_size', 'created_by', 'created_at', 'expires_at']
    list_filter = ['export_type', 'format', 'status', 'created_at']
    search_fields = ['code', 'created_by__email']
    readonly_fields = [
        'id', 'code', 'file_size', 'created_at', 'completed_at'
    ]
    ordering = ['-created_at']
    date_hierarchy = 'created_at'


@admin.register(SystemSetting)
class SystemSettingAdmin(admin.ModelAdmin):
    list_display = ['key', 'value', 'is_editable', 'updated_by', 'updated_at']
    list_filter = ['is_editable', 'updated_at']
    search_fields = ['key', 'description']
    readonly_fields = ['id', 'updated_at']
    ordering = ['key']


@admin.register(DeadlineConfig)
class DeadlineConfigAdmin(admin.ModelAdmin):
    list_display = ['criticality', 'response_days', 'resolution_days', 'escalation_days_after', 'is_active']
    list_filter = ['is_active']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['criticality__level']
