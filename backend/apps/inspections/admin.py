from django.contrib import admin

from .models import (
    InspectionStatus,
    Inspection,
    InspectionParticipant,
    InspectionDefect,
    InspectionMedia,
    InspectionAct
)


@admin.register(InspectionStatus)
class InspectionStatusAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'color', 'order', 'is_active']
    list_filter = ['is_active']
    search_fields = ['name', 'code']
    ordering = ['order']


class InspectionParticipantInline(admin.TabularInline):
    model = InspectionParticipant
    extra = 0
    raw_id_fields = ['user', 'contractor']


class InspectionDefectInline(admin.TabularInline):
    model = InspectionDefect
    extra = 0
    raw_id_fields = ['defect']


class InspectionMediaInline(admin.TabularInline):
    model = InspectionMedia
    extra = 0
    raw_id_fields = ['uploaded_by']


@admin.register(Inspection)
class InspectionAdmin(admin.ModelAdmin):
    list_display = [
        'code', 'title', 'object', 'status', 'planned_date',
        'created_by', 'is_deleted', 'created_at'
    ]
    list_filter = ['status', 'is_deleted', 'planned_date', 'created_at']
    search_fields = ['code', 'title', 'object__name', 'object__code']
    raw_id_fields = ['object', 'created_by', 'completed_by']
    date_hierarchy = 'planned_date'
    ordering = ['-planned_date']
    inlines = [InspectionParticipantInline, InspectionDefectInline, InspectionMediaInline]

    fieldsets = (
        (None, {
            'fields': ('code', 'title', 'description', 'object', 'status')
        }),
        ('Планирование', {
            'fields': ('planned_date', 'planned_time', 'location')
        }),
        ('Выполнение', {
            'fields': ('actual_start', 'actual_end', 'completed_by', 'result_summary')
        }),
        ('Служебная информация', {
            'fields': ('created_by', 'is_deleted', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    readonly_fields = ['created_at', 'updated_at']


@admin.register(InspectionParticipant)
class InspectionParticipantAdmin(admin.ModelAdmin):
    list_display = [
        'inspection', 'user', 'contractor', 'role',
        'confirmation_status', 'attended', 'invited_at'
    ]
    list_filter = ['role', 'confirmation_status', 'attended']
    search_fields = [
        'inspection__code', 'user__email', 'user__username',
        'contractor__name'
    ]
    raw_id_fields = ['inspection', 'user', 'contractor']


@admin.register(InspectionDefect)
class InspectionDefectAdmin(admin.ModelAdmin):
    list_display = [
        'inspection', 'defect', 'status_before', 'status_after', 'added_at'
    ]
    list_filter = ['added_at']
    search_fields = ['inspection__code', 'defect__code']
    raw_id_fields = ['inspection', 'defect', 'status_before', 'status_after']


@admin.register(InspectionMedia)
class InspectionMediaAdmin(admin.ModelAdmin):
    list_display = [
        'inspection', 'file_type', 'file_size', 'uploaded_by', 'uploaded_at'
    ]
    list_filter = ['file_type', 'uploaded_at']
    search_fields = ['inspection__code', 'description']
    raw_id_fields = ['inspection', 'uploaded_by']


@admin.register(InspectionAct)
class InspectionActAdmin(admin.ModelAdmin):
    list_display = [
        'act_number', 'inspection', 'act_date', 'generated_by', 'generated_at'
    ]
    list_filter = ['act_date', 'generated_at']
    search_fields = ['act_number', 'inspection__code']
    raw_id_fields = ['inspection', 'generated_by']
