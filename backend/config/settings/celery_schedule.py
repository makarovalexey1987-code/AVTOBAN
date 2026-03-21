from celery.schedules import crontab

CELERY_BEAT_SCHEDULE = {
    "check-deadlines": {
        "task": "apps.notifications.tasks.check_deadlines_task",
        "schedule": crontab(minute="*/15"),
        "options": {"queue": "default"},
    },
    "send-reminders": {
        "task": "apps.notifications.tasks.send_reminders_task",
        "schedule": crontab(minute="*/15"),
        "options": {"queue": "default"},
    },
    "escalate-overdue": {
        "task": "apps.notifications.tasks.escalate_overdue_task",
        "schedule": crontab(minute=0),
        "options": {"queue": "default"},
    },
    "send-daily-digest": {
        "task": "apps.notifications.tasks.send_daily_digest_task",
        "schedule": crontab(hour=9, minute=0),
        "options": {"queue": "default"},
    },
    "cleanup-old-notifications": {
        "task": "apps.notifications.tasks.cleanup_old_notifications_task",
        "schedule": crontab(hour=3, minute=0),
        "options": {"queue": "default"},
    },
    "retry-failed-notifications": {
        "task": "apps.notifications.tasks.retry_failed_notifications_task",
        "schedule": crontab(minute="*/30"),
        "options": {"queue": "default"},
    },
    "send-weekly-digest": {
        "task": "apps.notifications.tasks.send_weekly_digest_task",
        "schedule": crontab(hour=9, minute=0, day_of_week=1),
        "options": {"queue": "default"},
    },
}
