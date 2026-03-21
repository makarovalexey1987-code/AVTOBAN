# Схема базы данных AVTO_DEF

База данных PostgreSQL. Ниже приведена схема основных сущностей и связей.

## Диаграмма связей (Mermaid)

```mermaid
erDiagram
    User ||--o{ UserRole : has
    User ||--o{ UserObjectAccess : has
    User ||--o{ Object : "responsible"
    User ||--o{ Defect : "created_by"
    User ||--o{ Inspection : "created_by"
    User ||--o{ Dispute : "initiated_by"
    User ||--o{ Notification : "recipient"

    Role ||--o{ UserRole : "assigned to"
    Role ||--o{ EscalationRule : "escalate_to"
    Role ||--o{ RoutingRule : "responsible"

    ObjectType ||--o{ Object : "type"
    Object ||--o{ ObjectContractor : has
    Object ||--o{ ObjectChangeLog : has
    Object ||--o{ Defect : has
    Object ||--o{ Inspection : has

    Contractor ||--o{ ObjectContractor : "participates"
    Contractor ||--o{ Defect : "assigned"
    Contractor ||--o{ InspectionParticipant : "participates"
    Contractor ||--o{ Dispute : "involved"

    DefectCategory ||--o{ Defect : "category"
    DefectCriticality ||--o{ Defect : "criticality"
    DefectStatus ||--o{ Defect : "status"
    DefectStatus ||--o{ StatusTransition : "from"
    DefectStatus ||--o{ StatusTransition : "to"
    DefectStatus ||--o{ StatusHistory : "from"
    DefectStatus ||--o{ StatusHistory : "to"

    Defect ||--o{ DefectMedia : has
    Defect ||--o{ DefectRoute : has
    Defect ||--o{ StatusHistory : has
    Defect ||--o{ Dispute : has
    Defect ||--o{ DefectGroup : "grouped in"
    Defect ||--o{ Reminder : has

    DefectTemplate }o--|| DefectCategory : "category"
    DefectTemplate }o--|| DefectCriticality : "criticality"

    Inspection ||--o{ InspectionParticipant : has
    Inspection ||--o{ InspectionDefect : has
    Inspection ||--o{ InspectionMedia : has
    Inspection ||--o{ InspectionAct : has
    Inspection ||--o{ Reminder : has

    InspectionStatus ||--o{ Inspection : "status"

    DisputeStatus ||--o{ Dispute : "status"
    DisputeReason ||--o{ Dispute : "reason"
    Dispute ||--o{ DisputeComment : has
    Dispute ||--o{ DisputeMedia : has
    Dispute ||--o{ DisputeHistory : has

    NotificationChannel ||--o{ Notification : "channel"
    NotificationType ||--o{ Notification : "type"
    NotificationTemplate ||--o{ NotificationType : "template"
    Notification ||--o{ DeliveryAttempt : has

    Object {
        uuid id PK
        string name
        string code
        string address
        json road_address
        date warranty_start_date
        date warranty_end_date
        boolean is_active
        boolean is_deleted
    }

    Contractor {
        int id PK
        string name
        string inn
        string contact_email
        string contact_phone
        boolean is_active
    }

    Defect {
        uuid id PK
        string code
        string title
        text description
        string location
        json road_address
        string process_type
        datetime warranty_verified_at
        int warranty_verified_by_id
        date detected_at
        date response_deadline
        date resolution_deadline
        boolean is_deleted
    }

    Inspection {
        uuid id PK
        string code
        string title
        string inspection_type
        json road_address
        date planned_date
        text result_summary
        boolean is_deleted
    }

    Dispute {
        uuid id PK
        string code
        text description
        text resolution
        datetime resolved_at
    }

    User {
        int id PK
        string email
        string username
        string first_name
        string last_name
    }

    Notification {
        int id PK
        string subject
        text body
        boolean is_read
        boolean is_sent
        datetime sent_at
    }
```

## Основные таблицы

### Пользователи и доступ

| Таблица | Описание |
|--------|----------|
| users_user | Пользователи системы |
| users_role | Роли (Администратор, Инспектор, Подрядчик и др.) |
| users_userrole | Связь пользователь — роль |
| users_userobjectaccess | Доступ пользователя к объектам |

### Объекты

| Таблица | Описание |
|---------|----------|
| object_types | Типы объектов |
| contractors | Подрядчики |
| objects | Объекты строительства |
| object_contractors | Связь объект — подрядчик (включая `work_type` и `road_zone`) |
| object_change_logs | Журнал изменений объектов |

### Дефекты

| Таблица | Описание |
|---------|----------|
| defect_categories | Категории дефектов (иерархия) |
| defect_criticalities | Уровни критичности |
| defect_statuses | Статусы дефектов |
| status_transitions | Разрешенные переходы между статусами |
| defects | Дефекты |
| defect_media | Файлы (фото, видео) дефектов |
| defect_templates | Шаблоны дефектов |
| defect_groups | Группы дефектов |
| defect_routes | Маршрутизация дефектов |
| defect_dispute_reasons | Справочник причин спора (домен дефектов) |
| status_history | История смены статусов |

Поля спора (инициатор, сроки, текст причины, решение) хранятся в таблице `defects` (статус `IN_DISPUTE` и связанные колонки). Отдельные таблицы `disputes*` после миграции данных не используются.

### Осмотры

| Таблица | Описание |
|---------|----------|
| inspection_statuses | Статусы осмотров |
| inspections | Осмотры |
| inspection_participants | Участники осмотров |
| inspection_defects | Дефекты, зафиксированные осмотром |
| inspection_media | Медиа-материалы осмотра |
| inspection_acts | Акта осмотров |

### Уведомления

| Таблица | Описание |
|---------|----------|
| notification_channels | Каналы (Email, in-app) |
| notification_templates | Шаблоны уведомлений |
| notification_types | Типы уведомлений |
| notifications | Уведомления |
| delivery_attempts | Попытки доставки |
| escalation_rules | Правила эскалации |
| reminders | Напоминания |
| routing_rules | Правила маршрутизации |

## Индексы

Основные индексы для производительности:

- `defects(object_id, status_id)` — фильтрация по объекту и статусу
- `defects(process_type, status_id)` — выборка гарантийного/обычного контура
- `defects(assigned_contractor_id, status_id)` — дефекты подрядчика
- `defects(response_deadline)`, `defects(resolution_deadline)` — контроль сроков
- `inspections(inspection_type, planned_date)` — выборка типов осмотров по датам
- `defects(created_at)` — сортировка по дате
- `notifications(recipient_id, is_read)` — уведомления пользователя
- `audit_log(entity_type, entity_id)` — история сущности

## Soft Delete

Для сущностей Object, Defect, Contractor, User используется мягкое удаление:

- Поле `is_deleted` или `deleted_at`
- В запросах по умолчанию отфильтровываются удаленные записи
- Физическое удаление не выполняется
