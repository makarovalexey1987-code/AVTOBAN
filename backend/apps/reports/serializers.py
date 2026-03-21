from rest_framework import serializers
from .models import ReportType, ReportTemplate, Report, ActType, Act


class ReportTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReportType
        fields = [
            'id',
            'name',
            'code',
            'description',
            'available_formats',
            'default_format',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ReportTemplateSerializer(serializers.ModelSerializer):
    report_type_name = serializers.CharField(source='report_type.name', read_only=True)

    class Meta:
        model = ReportTemplate
        fields = [
            'id',
            'report_type',
            'report_type_name',
            'name',
            'version',
            'template_file',
            'config',
            'is_default',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ReportSerializer(serializers.ModelSerializer):
    report_type_name = serializers.CharField(source='report_type.name', read_only=True)
    template_name = serializers.CharField(source='template.name', read_only=True, allow_null=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    format_display = serializers.CharField(source='get_format_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    download_url = serializers.SerializerMethodField()

    class Meta:
        model = Report
        fields = [
            'id',
            'code',
            'report_type',
            'report_type_name',
            'template',
            'template_name',
            'format',
            'format_display',
            'parameters',
            'file',
            'file_size',
            'status',
            'status_display',
            'error_message',
            'created_by',
            'created_by_name',
            'created_at',
            'completed_at',
            'expires_at',
            'download_url',
        ]
        read_only_fields = [
            'id',
            'code',
            'file',
            'file_size',
            'status',
            'error_message',
            'created_by',
            'created_at',
            'completed_at',
        ]

    def get_download_url(self, obj):
        if obj.status == Report.Status.COMPLETED and obj.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(f'/api/v1/reports/{obj.id}/download/')
        return None


class ReportListSerializer(serializers.ModelSerializer):
    report_type_name = serializers.CharField(source='report_type.name', read_only=True)
    format_display = serializers.CharField(source='get_format_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Report
        fields = [
            'id',
            'code',
            'report_type_name',
            'format_display',
            'status',
            'status_display',
            'file_size',
            'created_at',
            'completed_at',
        ]


class ReportGenerateSerializer(serializers.Serializer):
    format = serializers.ChoiceField(
        choices=['xlsx', 'pdf', 'csv'],
        default='xlsx'
    )
    object_id = serializers.IntegerField(required=False, allow_null=True)
    contractor_id = serializers.IntegerField(required=False, allow_null=True)
    status_id = serializers.UUIDField(required=False, allow_null=True)
    criticality_id = serializers.UUIDField(required=False, allow_null=True)
    date_from = serializers.DateField(required=False, allow_null=True)
    date_to = serializers.DateField(required=False, allow_null=True)
    warranty_scope = serializers.BooleanField(required=False, default=False)

    def validate(self, attrs):
        date_from = attrs.get('date_from')
        date_to = attrs.get('date_to')
        if date_from and date_to and date_from > date_to:
            raise serializers.ValidationError({
                'date_to': 'Дата окончания должна быть позже даты начала'
            })
        return attrs


class ObjectReportGenerateSerializer(serializers.Serializer):
    object_id = serializers.IntegerField(required=True)
    format = serializers.ChoiceField(
        choices=['xlsx', 'pdf', 'csv'],
        default='xlsx'
    )


class ContractorReportGenerateSerializer(serializers.Serializer):
    contractor_id = serializers.IntegerField(required=False, allow_null=True)
    format = serializers.ChoiceField(
        choices=['xlsx', 'pdf', 'csv'],
        default='xlsx'
    )
    object_id = serializers.UUIDField(required=False, allow_null=True)


class ActTypeSerializer(serializers.ModelSerializer):
    code_display = serializers.CharField(source='get_code_display', read_only=True)

    class Meta:
        model = ActType
        fields = [
            'id',
            'name',
            'code',
            'code_display',
            'template_file',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ActSerializer(serializers.ModelSerializer):
    act_type_name = serializers.CharField(source='act_type.name', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    related_object_type_name = serializers.CharField(
        source='related_object_type.model',
        read_only=True
    )
    download_url = serializers.SerializerMethodField()

    class Meta:
        model = Act
        fields = [
            'id',
            'act_type',
            'act_type_name',
            'act_number',
            'act_date',
            'related_object_type',
            'related_object_type_name',
            'related_object_id',
            'file',
            'file_size',
            'created_by',
            'created_by_name',
            'created_at',
            'download_url',
        ]
        read_only_fields = [
            'id',
            'act_number',
            'file',
            'file_size',
            'created_by',
            'created_at',
        ]

    def get_download_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(f'/api/v1/acts/{obj.id}/download/')
        return None


class ActListSerializer(serializers.ModelSerializer):
    act_type_name = serializers.CharField(source='act_type.name', read_only=True)

    class Meta:
        model = Act
        fields = [
            'id',
            'act_type_name',
            'act_number',
            'act_date',
            'file_size',
            'created_at',
        ]


class InspectionActGenerateSerializer(serializers.Serializer):
    inspection_id = serializers.UUIDField(required=True)


class ResolutionActGenerateSerializer(serializers.Serializer):
    defect_id = serializers.UUIDField(required=True)
