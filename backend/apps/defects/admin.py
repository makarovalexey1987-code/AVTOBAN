from django.contrib import admin
from .models import (
    DefectCategory,
    DefectCriticality,
    DefectStatus,
    StatusTransition,
    Defect,
    DefectDisputeReason,
    DefectMedia,
    DefectGroup,
    DefectTemplate,
    StatusHistory,
    DefectRoute,
)


@admin.register(DefectCategory)
class DefectCategoryAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'parent', 'is_active', 'created_at']
    list_filter = ['is_active', 'parent']
    search_fields = ['name', 'code', 'description']
    ordering = ['name']


@admin.register(DefectCriticality)
class DefectCriticalityAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'level', 'color', 'response_days', 'resolution_days', 'is_active']
    list_filter = ['is_active']
    search_fields = ['name', 'code']
    ordering = ['level']


@admin.register(DefectDisputeReason)
class DefectDisputeReasonAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'is_active']
    list_filter = ['is_active']
    search_fields = ['name', 'code']


@admin.register(DefectStatus)
class DefectStatusAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'order', 'color', 'is_initial', 'is_final', 'is_active']
    list_filter = ['is_active', 'is_initial', 'is_final']
    search_fields = ['name', 'code']
    ordering = ['order']


@admin.register(StatusTransition)
class StatusTransitionAdmin(admin.ModelAdmin):
    list_display = ['from_status', 'to_status', 'requires_comment', 'is_active']
    list_filter = ['is_active', 'requires_comment']
    search_fields = ['from_status__name', 'to_status__name']


@admin.register(Defect)
class DefectAdmin(admin.ModelAdmin):
    list_display = [
        'code', 'title', 'object', 'category', 'criticality',
        'status', 'assigned_contractor', 'created_at'
    ]
    list_filter = ['status', 'criticality', 'category', 'is_deleted']
    search_fields = ['code', 'title', 'description', 'location']
    raw_id_fields = ['object', 'assigned_contractor', 'created_by']
    readonly_fields = ['code', 'created_at', 'updated_at']
    ordering = ['-created_at']


@admin.register(DefectMedia)
class DefectMediaAdmin(admin.ModelAdmin):
    list_display = ['defect', 'file_type', 'file_size', 'uploaded_by', 'uploaded_at']
    list_filter = ['file_type']
    search_fields = ['defect__code']
    raw_id_fields = ['defect', 'uploaded_by']


@admin.register(DefectGroup)
class DefectGroupAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_by', 'created_at']
    search_fields = ['name']
    raw_id_fields = ['created_by']
    filter_horizontal = ['defects']


@admin.register(DefectTemplate)
class DefectTemplateAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'criticality', 'is_active', 'created_at']
    list_filter = ['is_active', 'category', 'criticality']
    search_fields = ['name', 'title', 'description']
    raw_id_fields = ['created_by']


@admin.register(StatusHistory)
class StatusHistoryAdmin(admin.ModelAdmin):
    list_display = ['defect', 'from_status', 'to_status', 'changed_by', 'created_at']
    list_filter = ['to_status']
    search_fields = ['defect__code', 'comment']
    raw_id_fields = ['defect', 'changed_by']
    readonly_fields = ['created_at']


@admin.register(DefectRoute)
class DefectRouteAdmin(admin.ModelAdmin):
    list_display = ['defect', 'responsible_user', 'assigned_by', 'assigned_at']
    search_fields = ['defect__code']
    raw_id_fields = ['defect', 'responsible_user', 'assigned_by']
    readonly_fields = ['assigned_at']
