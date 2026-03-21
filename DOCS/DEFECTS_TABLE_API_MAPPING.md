# Сопоставление потребностей таблицы дефектов с API дефектов

**Дата:** 18.03.2025  
**Контекст:** Таблица дефектов с серверной пагинацией, сортировкой и фильтрацией. НФТ: до 1 млн дефектов, время отклика API ≤200 ms (p95).

**Источники:** API.md, TECHNICAL_REQUIREMENTS.md (раздел 7.1, 8.4), DATABASE_SCHEMA.md, backend (serializers, filters, views), frontend (types, api, DefectCard).

---

## 1. Текущие фильтры API

### 1.1 Документированы в API.md

| Параметр      | Описание                              |
|---------------|----------------------------------------|
| `search`      | Полнотекстовый поиск по code, title, description, location |
| `ordering`    | Сортировка (напр. `-created_at`, `title`) |
| `road_name`   | Фильтр по названию дороги (`road_address.road_name`) |
| `road_km`     | Фильтр по километру                    |
| `process_type`| `STANDARD` / `WARRANTY`                |
| `is_warranty_case` | `true` / `false` (фильтр по process_type) |

### 1.2 Реализованы в DefectFilter (filters.py), но не описаны в API.md

| Параметр                | Тип     | Описание                                  |
|-------------------------|---------|--------------------------------------------|
| `object`                | UUID    | Фильтр по объекту                         |
| `category`               | UUID    | Фильтр по категории дефекта               |
| `criticality`            | UUID    | Фильтр по критичности                     |
| `status`                | UUID    | Фильтр по статусу (id)                    |
| `status_code`           | string  | Фильтр по коду статуса (assigned, on_review и т.д.) |
| `assigned_contractor`    | int     | Фильтр по подрядчику                      |
| `created_by`            | int     | Фильтр по создателю (инспектору)         |
| `detected_at_from`       | date    | Диапазон даты обнаружения (от)           |
| `detected_at_to`        | date    | Диапазон даты обнаружения (до)           |
| `created_at_from`       | datetime| Диапазон создания (от)                   |
| `created_at_to`         | datetime| Диапазон создания (до)                   |
| `response_deadline_from`| date    | Диапазон срока реакции (от)              |
| `response_deadline_to`  | date    | Диапазон срока реакции (до)              |
| `resolution_deadline_from` | date | Диапазон срока устранения (от)         |
| `resolution_deadline_to`  | date  | Диапазон срока устранения (до)           |
| `overdue`               | bool    | Только просроченные (`true`)             |
| `has_contractor`        | bool    | Назначен подрядчик / нет                 |

---

## 2. Поля, необходимые для таблицы

### 2.1 Колонки таблицы (по DefectCard, DefectListSerializer, ТЗ)

| Колонка          | Нужное поле           | DefectListSerializer | Статус |
|------------------|-----------------------|----------------------|--------|
| Объект           | object, object_code, object_name | object_code, object_name | ✅ |
| Подрядчик        | contractor_name       | contractor_name     | ✅ |
| Инспектор        | created_by_name       | created_by_name     | ✅ |
| Категория        | category_name         | category_name       | ✅ |
| Критичность      | criticality_name, criticality_color | Есть | ✅ |
| Дорожная привязка| road_address          | road_address        | ✅ |
| Статус           | status_name, status_color | status_name, status_color | ✅ |
| Сроки            | response_deadline, resolution_deadline | Есть | ✅ |
| Просрочка        | is_overdue            | is_overdue          | ✅ |
| Эскалация        | escalation_level      | —                   | ❌ |

### 2.2 Отсутствующие поля в DefectListSerializer

- **object_id, category_id, status_id, criticality_id, assigned_contractor_id** — для перехода из таблицы к фильтру/детализации и для корректной работы фильтров по id на фронте (сейчас только имена).
- **escalation_level** (или признак эскалации) — в модели Defect поля нет. Эскалация хранится в Reminder/EscalationRule, не на дефекте.

### 2.3 Дополнительно для табличного экрана

- **process_type**, **is_warranty_case** — есть в DefectListSerializer.
- **object** как вложенный объект с id — отсутствует (только object_code, object_name); для ссылки на объект достаточно object_id.
- **media_count** — нет в списке; DefectSerializer имеет media_count.

---

## 3. Пробелы

### 3.1 Фильтры, которые нужны таблице

| Фильтр         | В API | Примечание |
|----------------|-------|------------|
| status_id      | ✅    | Параметр `status`, значение — UUID (status.id) |
| category_id    | ✅    | Параметр `category`, UUID |
| contractor_id  | ✅    | Параметр `assigned_contractor`, int |
| inspector_id   | ✅    | Параметр `created_by`, int |
| is_overdue     | ✅    | Параметр `overdue`, bool |
| escalation_level | ❌  | Отсутствует; поля на дефекте нет |

### 3.2 Соответствие имён параметров

- Фронт передаёт `is_overdue` → API ожидает `overdue` (маппинг есть в `api.ts`).
- Фронт использует `status` как number в типах, но status.id — UUID; возможны ошибки при фильтрации.

### 3.3 Эскалация

В модели Defect нет `escalation_level`. Данные эскалации есть в:
- `Reminder` (напоминания по дефекту)
- `EscalationRule` (правила)
- `adminpanel.DeadlineConfig` (escalation_days_after)

Для фильтра/колонки «эскалация» требуется либо новое поле/аннотация на уровне API, либо отдельный эндпоинт/агрегация.

---

## 4. Рекомендации

### 4.1 API

1. **Документировать** в API.md все параметры DefectFilter (object, category, status, assigned_contractor, created_by, overdue, has_contractor, диапазоны дат).
2. **Добавить фильтр по эскалации**:
   - Добавить в Defect аннотацию/поле `escalation_level` или булев флаг `is_escalated`, если бизнес-логика это допускает;
   - либо ввести фильтр `is_escalated` (bool), считающий дефекты с активными напоминаниями/эскалациями.
3. **Унифицировать пагинацию**: TECHNICAL_REQUIREMENTS 8.3 задаёт cursor-based для списков, а по умолчанию используется page-based (`StandardResultsSetPagination`). Либо задать для DefectViewSet `CursorSetPagination`, либо обновить ТЗ и фронт под page-based.

### 4.2 Сериализатор DefectListSerializer

1. **Добавить id для связей**:
   - `object_id`, `category_id`, `status_id`, `criticality_id`, `assigned_contractor_id`
   - нужны для фильтрации и перехода к детализации из таблицы.
2. **Добавить media_count** — для отображения количества медиа в строке.
3. **Опционально** — поле эскалации (если появится источник данных).

### 4.3 Производительность (НФТ ≤200 ms, до 1 млн записей)

1. **select_related** — уже используется для object, category, criticality, status, assigned_contractor, created_by.
2. **Индексы** — по filters.py и DATABASE_SCHEMA.md индексы по object, status, assigned_contractor, response_deadline, resolution_deadline, created_at есть; при добавлении `is_escalated`/эскалации — оценить потребность в индексе.
3. **Пагинация** — cursor-based предпочтительнее для больших объёмов, т.к. offset-based деградирует на глубоких страницах.

### 4.4 Сортировка

Текущие `ordering_fields`: `code`, `created_at`, `detected_at`, `response_deadline`, `resolution_deadline`, `criticality__level`.

**Рекомендация:** Добавить, при необходимости, сортировку по:
- `object__name`
- `category__name`
- `status__order` / `status__name`
- `assigned_contractor__name`

---

## 5. Сводная таблица

| Аспект              | Текущее состояние              | Рекомендация                           |
|---------------------|--------------------------------|----------------------------------------|
| Фильтр status_id    | ✅ (параметр `status`)         | —                                       |
| Фильтр category_id  | ✅ (параметр `category`)       | —                                       |
| Фильтр contractor_id| ✅ (assigned_contractor)       | —                                       |
| Фильтр inspector_id | ✅ (created_by)                | —                                       |
| Фильтр is_overdue   | ✅ (overdue)                   | —                                       |
| Фильтр escalation   | ❌                             | Добавить поле/аннотацию + фильтр        |
| Поля для колонок    | В основном есть               | Добавить object_id и др. id, media_count |
| Пагинация           | Page-based (по умолчанию)     | Согласовать cursor vs page, настроить   |
| Документация API    | Неполная                      | Добавить все фильтры в API.md            |
