import os
import sys


def setup_django() -> None:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    import django
    django.setup()


def main() -> int:
    setup_django()

    from django.db.models import Count, F, Q
    from apps.defects.models import Defect, StatusHistory
    from apps.inspections.models import Inspection
    from apps.objects.models import ObjectContractor

    checks = []

    defects_without_road = Defect.objects.filter(is_deleted=False).filter(
        road_address__isnull=True
    ).count() + Defect.objects.filter(is_deleted=False, road_address={}).count()
    checks.append(("Дефекты без дорожной привязки", defects_without_road))

    inspections_without_road = Inspection.objects.filter(is_deleted=False).filter(
        road_address__isnull=True
    ).count() + Inspection.objects.filter(is_deleted=False, road_address={}).count()
    checks.append(("Осмотры без дорожной привязки", inspections_without_road))

    warranty_out_of_period = Defect.objects.filter(
        is_deleted=False,
        process_type=Defect.ProcessType.WARRANTY,
    ).exclude(
        object__warranty_start_date__isnull=False,
        object__warranty_end_date__isnull=False,
    ).count() + Defect.objects.filter(
        is_deleted=False,
        process_type=Defect.ProcessType.WARRANTY,
    ).filter(
        Q(detected_at__lt=F("object__warranty_start_date")) |
        Q(detected_at__gt=F("object__warranty_end_date"))
    ).count()
    checks.append(("Гарантийные дефекты вне гарантийного периода", warranty_out_of_period))

    unresolved_duplicates = Defect.objects.filter(
        is_deleted=False,
        process_type=Defect.ProcessType.WARRANTY,
        status__is_final=False,
    ).values(
        "object_id",
        "category_id",
        "road_address__road_name",
        "road_address__km",
        "road_address__picket",
        "road_address__direction",
    ).order_by().annotate(group_count=Count("id"))
    duplicate_count = sum(1 for item in unresolved_duplicates if item["group_count"] > 1)
    checks.append(("Повторные открытые гарантийные дефекты по одному участку", duplicate_count))

    missing_history = Defect.objects.filter(is_deleted=False).exclude(
        id__in=StatusHistory.objects.values_list("defect_id", flat=True)
    ).count()
    checks.append(("Дефекты без истории статусов", missing_history))

    invalid_contract_ranges = ObjectContractor.objects.exclude(
        warranty_start_date__isnull=True
    ).exclude(
        warranty_end_date__isnull=True
    ).filter(
        warranty_start_date__gt=F("warranty_end_date")
    ).count()
    checks.append(("Связи объект-подрядчик с некорректным периодом гарантии", invalid_contract_ranges))

    print("Проверка целостности данных AVTO_DEF")
    print("-" * 60)
    total_issues = 0
    for label, value in checks:
        total_issues += value
        print(f"{label}: {value}")
    print("-" * 60)
    print(f"Итого потенциальных проблем: {total_issues}")
    return 1 if total_issues else 0


if __name__ == "__main__":
    sys.exit(main())
