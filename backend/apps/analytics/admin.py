from django.contrib import admin
from .models import AnalyticsSnapshot, DashboardWidget, UserDashboard


@admin.register(AnalyticsSnapshot)
class AnalyticsSnapshotAdmin(admin.ModelAdmin):
    list_display = ['snapshot_type', 'snapshot_date', 'created_at']
    list_filter = ['snapshot_type', 'snapshot_date']
    search_fields = ['snapshot_date']
    readonly_fields = ['id', 'created_at']
    ordering = ['-snapshot_date', '-created_at']


@admin.register(DashboardWidget)
class DashboardWidgetAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'widget_type', 'is_active', 'created_at']
    list_filter = ['widget_type', 'is_active']
    search_fields = ['name', 'code']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['name']


@admin.register(UserDashboard)
class UserDashboardAdmin(admin.ModelAdmin):
    list_display = ['user', 'updated_at']
    search_fields = ['user__email', 'user__username']
    readonly_fields = ['id', 'updated_at']
    raw_id_fields = ['user']
