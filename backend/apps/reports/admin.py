from django.contrib import admin
from .models import ReportType, ReportTemplate, Report, ActType, Act


@admin.register(ReportType)
class ReportTypeAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'default_format', 'is_active', 'created_at']
    list_filter = ['is_active', 'default_format']
    search_fields = ['name', 'code']
    ordering = ['name']


@admin.register(ReportTemplate)
class ReportTemplateAdmin(admin.ModelAdmin):
    list_display = ['name', 'report_type', 'version', 'is_default', 'is_active', 'created_at']
    list_filter = ['report_type', 'is_default', 'is_active']
    search_fields = ['name', 'report_type__name']
    ordering = ['report_type', 'name']


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['code', 'report_type', 'format', 'status', 'created_by', 'created_at', 'completed_at']
    list_filter = ['report_type', 'format', 'status', 'created_at']
    search_fields = ['code', 'created_by__email']
    readonly_fields = ['code', 'file_size', 'created_at', 'completed_at']
    ordering = ['-created_at']
    date_hierarchy = 'created_at'


@admin.register(ActType)
class ActTypeAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'is_active', 'created_at']
    list_filter = ['is_active', 'code']
    search_fields = ['name', 'code']
    ordering = ['name']


@admin.register(Act)
class ActAdmin(admin.ModelAdmin):
    list_display = ['act_number', 'act_type', 'act_date', 'created_by', 'created_at']
    list_filter = ['act_type', 'act_date', 'created_at']
    search_fields = ['act_number', 'created_by__email']
    readonly_fields = ['act_number', 'file_size', 'created_at']
    ordering = ['-act_date', '-created_at']
    date_hierarchy = 'act_date'
