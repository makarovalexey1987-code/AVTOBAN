from django.contrib import admin
from .models import ObjectType, Contractor, Object, ObjectContractor, ObjectChangeLog


@admin.register(ObjectType)
class ObjectTypeAdmin(admin.ModelAdmin):
    list_display = ['name', 'is_active']
    list_filter = ['is_active']
    search_fields = ['name']


@admin.register(Contractor)
class ContractorAdmin(admin.ModelAdmin):
    list_display = ['name', 'inn', 'contact_person', 'contact_email', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'inn', 'contact_person']
    readonly_fields = ['created_at', 'updated_at']


class ObjectContractorInline(admin.TabularInline):
    model = ObjectContractor
    extra = 0
    raw_id_fields = ['contractor']


@admin.register(Object)
class ObjectAdmin(admin.ModelAdmin):
    list_display = ['code', 'name', 'object_type', 'address', 'is_active', 'is_deleted', 'created_at']
    list_filter = ['object_type', 'is_active', 'is_deleted', 'created_at']
    search_fields = ['code', 'name', 'address']
    readonly_fields = ['created_at', 'updated_at', 'deleted_at']
    raw_id_fields = ['responsible_user']
    inlines = [ObjectContractorInline]

    fieldsets = (
        (None, {
            'fields': ('code', 'name', 'object_type', 'address', 'description')
        }),
        ('Паспортные данные', {
            'fields': ('passport_data',),
            'classes': ('collapse',)
        }),
        ('Гарантия', {
            'fields': ('warranty_start_date', 'warranty_end_date')
        }),
        ('Ответственный', {
            'fields': ('responsible_user',)
        }),
        ('Статус', {
            'fields': ('is_active', 'is_deleted', 'deleted_at')
        }),
        ('Даты', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ObjectContractor)
class ObjectContractorAdmin(admin.ModelAdmin):
    list_display = ['object', 'contractor', 'work_type', 'contract_number', 'is_active']
    list_filter = ['is_active', 'contract_date']
    search_fields = ['object__code', 'object__name', 'contractor__name', 'contract_number']
    raw_id_fields = ['object', 'contractor']


@admin.register(ObjectChangeLog)
class ObjectChangeLogAdmin(admin.ModelAdmin):
    list_display = ['object', 'user', 'action', 'created_at']
    list_filter = ['action', 'created_at']
    search_fields = ['object__code', 'object__name', 'user__username']
    readonly_fields = ['object', 'user', 'action', 'changes', 'created_at']
    raw_id_fields = ['object', 'user']

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
