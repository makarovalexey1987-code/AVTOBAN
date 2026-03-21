import logging
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver

logger = logging.getLogger(__name__)


@receiver(post_save, sender="defects.Defect")
def on_defect_created(sender, instance, created, **kwargs):
    if not created:
        return
    
    try:
        from apps.notifications.services import NotificationService, get_contractor_recipients
        
        service = NotificationService()
        
        if instance.assigned_contractor:
            contractor = instance.assigned_contractor

            for user in get_contractor_recipients(contractor):
                service.send(
                    recipient=user,
                    notification_type_code="DEFECT_CREATED",
                    context={
                        "defect_code": instance.code,
                        "defect_title": instance.title,
                        "object_name": instance.object.name if instance.object else "",
                        "criticality": instance.criticality.name if instance.criticality else "",
                    },
                    related_object=instance
                )
        
        if instance.object and instance.object.responsible_user:
            service.send(
                recipient=instance.object.responsible_user,
                notification_type_code="DEFECT_CREATED",
                context={
                    "defect_code": instance.code,
                    "defect_title": instance.title,
                    "object_name": instance.object.name,
                    "criticality": instance.criticality.name if instance.criticality else "",
                },
                related_object=instance
            )
        
        logger.info(f"Notifications sent for new defect: {instance.code}")
    
    except Exception as e:
        logger.error(f"Error sending defect creation notifications: {e}")


@receiver(pre_save, sender="defects.Defect")
def track_defect_status_change(sender, instance, **kwargs):
    if not instance.pk:
        return
    
    try:
        from apps.defects.models import Defect
        old_instance = Defect.objects.get(pk=instance.pk)
        instance._old_status = old_instance.status
    except sender.DoesNotExist:
        instance._old_status = None


@receiver(post_save, sender="defects.Defect")
def on_defect_status_changed(sender, instance, created, **kwargs):
    if created:
        return
    
    old_status = getattr(instance, "_old_status", None)
    if old_status is None or old_status == instance.status:
        return
    
    try:
        from apps.notifications.services import NotificationService, get_contractor_recipients
        
        service = NotificationService()
        
        context = {
            "defect_code": instance.code,
            "defect_title": instance.title,
            "old_status": old_status.name if old_status else "",
            "new_status": instance.status.name if instance.status else "",
            "object_name": instance.object.name if instance.object else "",
        }
        
        if instance.assigned_contractor:
            for user in get_contractor_recipients(instance.assigned_contractor):
                service.send(
                    recipient=user,
                    notification_type_code="DEFECT_STATUS_CHANGED",
                    context=context,
                    related_object=instance
                )
        
        if instance.object and instance.object.responsible_user:
            service.send(
                recipient=instance.object.responsible_user,
                notification_type_code="DEFECT_STATUS_CHANGED",
                context=context,
                related_object=instance
            )
        
        if instance.created_by:
            service.send(
                recipient=instance.created_by,
                notification_type_code="DEFECT_STATUS_CHANGED",
                context=context,
                related_object=instance
            )
        
        logger.info(f"Status change notifications sent for defect: {instance.code}")
    
    except Exception as e:
        logger.error(f"Error sending defect status change notifications: {e}")


@receiver(post_save, sender="inspections.Inspection")
def on_inspection_created(sender, instance, created, **kwargs):
    if not created:
        return
    
    try:
        from apps.notifications.services import NotificationService
        from apps.inspections.models import InspectionParticipant
        
        service = NotificationService()
        
        context = {
            "inspection_code": instance.code,
            "inspection_title": instance.title,
            "planned_date": instance.planned_date.strftime("%d.%m.%Y") if instance.planned_date else "",
            "planned_time": instance.planned_time.strftime("%H:%M") if instance.planned_time else "",
            "object_name": instance.object.name if instance.object else "",
            "location": instance.location or "",
        }
        
        participants = InspectionParticipant.objects.filter(
            inspection=instance
        ).select_related("user", "contractor")
        
        for participant in participants:
            if participant.user:
                service.send(
                    recipient=participant.user,
                    notification_type_code="INSPECTION_CREATED",
                    context=context,
                    related_object=instance
                )
        
        if instance.object and instance.object.responsible_user:
            service.send(
                recipient=instance.object.responsible_user,
                notification_type_code="INSPECTION_CREATED",
                context=context,
                related_object=instance
            )
        
        logger.info(f"Notifications sent for new inspection: {instance.code}")
    
    except Exception as e:
        logger.error(f"Error sending inspection creation notifications: {e}")


