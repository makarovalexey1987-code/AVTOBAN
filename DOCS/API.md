# Описание API AVTO_DEF

API построено на Django REST Framework. Документация в формате OpenAPI доступна по адресу `/api/docs` (Swagger UI) и `/api/redoc` (ReDoc).

## Версионирование

Используется URL-версионирование: все эндпоинты имеют префикс `/api/v1/`.

Поддержка предыдущей версии API — минимум 6 месяцев после выхода новой.

## JWT-аутентификация

### Получение токенов

**POST** `/api/v1/auth/auth/login/`

Тело запроса:
```json
{
  "email": "user@example.com",
  "password": "password"
}
```

Ответ при успехе:
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "",
    "last_name": "",
    "roles": ["INSPECTOR"]
  },
  "message": "Вход выполнен успешно."
}
```

Токены передаются через HTTP-only cookies: `access_token`, `refresh_token`.

### Обновление токена

**POST** `/api/v1/auth/auth/refresh/`

Используется cookie `refresh_token`. В ответ устанавливается новый `access_token`.

### Выход

**POST** `/api/v1/auth/auth/logout/`

Требуется аутентификация. Токен обновления добавляется в черный список.

### Использование токена в запросах

При использовании cookies токен передается автоматически. Для Bearer-токена добавьте заголовок:

```
Authorization: Bearer <access_token>
```

## Формат ответов

### Успешный ответ (список)

```json
{
  "count": 100,
  "next": "http://api.example.com/api/v1/defects/?page=2",
  "previous": null,
  "results": [...]
}
```

### Успешный ответ (объект)

```json
{
  "id": "uuid",
  "field1": "value1",
  "field2": "value2"
}
```

### Ошибка валидации (400)

```json
{
  "field_name": ["Сообщение об ошибке."],
  "other_field": ["Другое сообщение."]
}
```

### Ошибка аутентификации (401)

```json
{
  "detail": "Учетные данные не были предоставлены."
}
```

### Ошибка доступа (403)

```json
{
  "detail": "У вас нет прав для выполнения этого действия."
}
```

### Ошибка не найдено (404)

```json
{
  "detail": "Не найдено."
}
```

## Пагинация

По умолчанию используется page-based пагинация DRF.

Параметры:

- `page` — номер страницы (по умолчанию 1)
- `page_size` — количество записей на странице (по умолчанию 20, максимум 100)

Пример: `GET /api/v1/defects/?page=2&page_size=50`

## Фильтрация и сортировка

Поддерживаются стандартные параметры DRF:

- `search` — полнотекстовый поиск (где применимо)
- `ordering` — сортировка, например `ordering=-created_at` или `ordering=title`

Дополнительные фильтры по дефектам, дорожной привязке и гарантийным случаям:

- `object` — фильтр по объекту
- `category` — фильтр по категории дефекта
- `criticality` — фильтр по уровню критичности
- `status` — фильтр по идентификатору статуса
- `status_code` — фильтр по коду статуса (`assigned`, `in_progress`, `on_review`, `disputed` и др.)
- `assigned_contractor` — фильтр по назначенному подрядчику
- `created_by` — фильтр по пользователю, создавшему дефект
- `detected_at_from`, `detected_at_to` — диапазон даты обнаружения
- `created_at_from`, `created_at_to` — диапазон даты создания
- `response_deadline_from`, `response_deadline_to` — диапазон срока реакции
- `resolution_deadline_from`, `resolution_deadline_to` — диапазон срока устранения
- `overdue` — только просроченные дефекты (`true` / `false`)
- `deadline_status` — статус срока: `on_time`, `due_soon`, `overdue`
- `has_contractor` — признак наличия назначенного подрядчика (`true` / `false`)

- `road_name` — фильтр по названию дороги (объекты, дефекты, осмотры)
- `road_km` — фильтр по километру (объекты, дефекты, осмотры)
- `process_type` — тип процесса дефекта: STANDARD, WARRANTY
- `is_warranty_case` — признак гарантийного случая (true/false)

Примеры:

- `GET /api/v1/defects/?search=трещина`
- `GET /api/v1/defects/?ordering=-created_at`
- `GET /api/v1/defects/?object=<uuid>&status_code=assigned`
- `GET /api/v1/defects/?category=<uuid>&criticality=<uuid>`
- `GET /api/v1/defects/?deadline_status=due_soon`
- `GET /api/v1/defects/?overdue=true&assigned_contractor=15`
- `GET /api/v1/objects/?object_type=1&is_active=true`
- `GET /api/v1/defects/?process_type=WARRANTY`
- `GET /api/v1/objects/?road_name=М-1`
- `GET /api/v1/analytics/...?warranty_scope=true` — только гарантийный контур

## Основные эндпоинты

### Аутентификация и пользователи

| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/v1/auth/auth/login/` | Вход |
| POST | `/api/v1/auth/auth/logout/` | Выход |
| POST | `/api/v1/auth/auth/refresh/` | Обновление токена |
| GET | `/api/v1/users/users/me/` | Текущий пользователь |

### Объекты

Объекты поддерживают поле `road_address` (дорожная привязка) — JSON с полями: `road_name`, `km`, `picket`, `direction`.

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/objects/` | Список объектов |
| POST | `/api/v1/objects/` | Создание объекта |
| GET | `/api/v1/objects/{id}/` | Детали объекта |
| PUT | `/api/v1/objects/{id}/` | Обновление объекта |
| DELETE | `/api/v1/objects/{id}/` | Удаление объекта |
| GET | `/api/v1/objects/types/` | Типы объектов |
| GET | `/api/v1/objects/contractors/` | Подрядчики |

### Дефекты

Дефекты поддерживают `road_address` (дорожная привязка) и контур гарантийного случая: `process_type` (STANDARD/WARRANTY), `is_warranty_case`, `warranty_verified_at`, `warranty_verified_by`. При создании дефекта `road_address` обязателен. При `process_type=WARRANTY` дата обнаружения должна попадать в гарантийный период объекта, а повторный открытый случай по тому же участку (объект + категория + дорожная привязка) блокируется.

Список `GET /api/v1/defects/` поддерживает серверную фильтрацию и сортировку по параметрам:

- `search`, `ordering`
- `object`, `category`, `criticality`, `status`, `status_code`
- `assigned_contractor`, `created_by`, `has_contractor`
- `detected_at_from`, `detected_at_to`
- `created_at_from`, `created_at_to`
- `response_deadline_from`, `response_deadline_to`
- `resolution_deadline_from`, `resolution_deadline_to`
- `overdue`, `deadline_status`
- `road_name`, `road_km`
- `process_type`, `is_warranty_case`

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/defects/` | Список дефектов |
| POST | `/api/v1/defects/` | Создание дефекта |
| GET | `/api/v1/defects/{id}/` | Детали дефекта |
| PUT | `/api/v1/defects/{id}/` | Обновление дефекта |
| DELETE | `/api/v1/defects/{id}/` | Удаление дефекта |
| GET | `/api/v1/defects/categories/` | Категории дефектов |
| GET | `/api/v1/defects/criticalities/` | Уровни критичности |
| GET | `/api/v1/defects/statuses/` | Статусы дефектов |
| GET | `/api/v1/defects/templates/` | Шаблоны дефектов |

### Осмотры

Осмотры поддерживают поля `road_address` (обязательная дорожная привязка) и `inspection_type` (PLANNED/WARRANTY/CONTROL).

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/inspections/` | Список осмотров |
| POST | `/api/v1/inspections/` | Создание осмотра |
| GET | `/api/v1/inspections/{id}/` | Детали осмотра |
| PUT | `/api/v1/inspections/{id}/` | Обновление осмотра |
| DELETE | `/api/v1/inspections/{id}/` | Удаление осмотра |

### Спор в рамках дефекта

Спор не выделен отдельным REST-ресурсом: данные спора хранятся на дефекте (поля `dispute_*` в ответе `GET /api/v1/defects/{id}/`), причины — в справочнике `defect_dispute_reasons` (см. админ-панель / сиды).

| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/v1/defects/{id}/dispute/` | Инициация спора подрядчиком: тело `{ "reason": "..." }`, переход в `IN_DISPUTE` |
| POST | `/api/v1/defects/{id}/resolve-dispute/` | Решение спора куратором/инспектором: `{ "outcome": "return_to_work" \| "reject", "resolution": "..." }` |

### Уведомления

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/notifications/` | Список уведомлений |
| GET | `/api/v1/notifications/{id}/` | Детали уведомления |
| POST | `/api/v1/notifications/defects/{defect_id}/route/` | Маршрутизация дефекта |

### Отчеты и акты

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/reports/reports/` | Список отчетов |
| POST | `/api/v1/reports/reports/defects/` | Реестр дефектов |
| POST | `/api/v1/reports/reports/summary/` | Сводка по статусам |
| POST | `/api/v1/reports/reports/contractors/` | Отчет по подрядчикам |
| POST | `/api/v1/reports/reports/overdue/` | Отчет по просрочкам |
| POST | `/api/v1/reports/reports/objects/` | Отчет по объекту |
| POST | `/api/v1/reports/reports/warranty-cases/` | Реестр гарантийных случаев |
| POST | `/api/v1/reports/reports/warranty-overdue/` | Просрочки по гарантийным случаям |
| POST | `/api/v1/reports/reports/contractor-rework/` | Рейтинг подрядчиков по повторным дефектам |
| GET | `/api/v1/acts/acts/` | Список актов |
| POST | `/api/v1/acts/acts/` | Формирование акта |

### Аналитика

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/analytics/` | Срезы аналитики |
| GET | `/api/v1/analytics/widgets/` | Виджеты дашборда |
| GET | `/api/v1/analytics/snapshots/` | Снимки аналитики |

### Административная панель

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/v1/admin/users/` | Пользователи |
| GET | `/api/v1/admin/audit/` | Журнал аудита |
| GET | `/api/v1/admin/settings/` | Системные настройки |
| GET | `/api/v1/admin/deadlines/` | Настройки сроков |
| GET | `/api/v1/admin/roles/` | Роли |
| POST | `/api/v1/admin/import/` | Импорт данных |
| POST | `/api/v1/admin/export/` | Экспорт данных |

## Rate limiting

Ограничения (при включенном throttling):

- API: 100 запросов в минуту
- Формы: 10 запросов в минуту
- Аутентификация: 3 запроса в минуту
