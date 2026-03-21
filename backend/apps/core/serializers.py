from rest_framework import serializers


class BaseSerializer(serializers.ModelSerializer):
    class Meta:
        abstract = True
        read_only_fields = ["id", "created_at", "updated_at"]


class TimestampedSerializer(serializers.Serializer):
    id = serializers.UUIDField(read_only=True)
    created_at = serializers.DateTimeField(read_only=True)
    updated_at = serializers.DateTimeField(read_only=True)
