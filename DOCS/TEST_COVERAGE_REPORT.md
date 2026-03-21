# Отчет о покрытии тестами AVTO_DEF

Дата: 15.03.2025 (обновлено после мультиагентного запуска)

## Сводка

| Компонент | Покрытие строк | Тестов | Статус |
|-----------|----------------|--------|--------|
| **Backend** | 73% | 310 | Пройдено |
| **frontend-inspector** | ~56% | ~280 | Частично (цель 70% — требуется доработка) |
| **frontend-contractor** | 75.27% | 234 | Пройдено (цель 70%+) |
| **frontend-admin** | 71.15% | 151 | Пройдено (цель 70%+) |

---

## Backend (Django, pytest)

**Общее покрытие: 73%** (9084 строк, 2450 непокрытых)

### Покрытие по модулям

| Модуль | Покрытие | Примечание |
|--------|----------|------------|
| adminpanel | 85% | Импорт/экспорт, справочники, пользователи |
| analytics | 78% | Дашборд, динамика, распределения |
| contractor | 76% | API подрядчика |
| core | 67% | Исключения, middleware |
| defects | 82–93% | Модели, сериализаторы, views, сценарии спора |
| inspections | 62–100% | services 92%, views 93% |
| notifications | 43–94% | services 43%, tasks 0% |
| objects | 60–95% | repositories 60%, models 95% |
| reports | 25–97% | xlsx 25%, csv 97% |
| users | 58–95% | permissions 58%, models 95% |

### Слабо покрытые области backend

- `apps/notifications/tasks.py` — 0%
- `apps/notifications/services.py` — 43%
- `apps/reports/generators/xlsx.py` — 25%
- `apps/users/permissions.py` — 58%

### Запуск тестов backend

```bash
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend pytest --cov=apps -v
```

---

## Frontend

### frontend-inspector (12.46% строк, 48.47% ветвлений)

**Хорошо покрыто:**
- UI: Button, Input, Badge, Card, EmptyState, Modal, Accordion, Tabs, DropdownMenu
- Утилиты: formatters, cn, useDebounce
- LoginForm, DefectCard, ObjectCard, InspectionCard, NotificationCard
- Виджеты: OverdueDefectsWidget, StatusSummaryWidget

**Слабо покрыто:**
- Страницы, роутинг, провайдеры
- API-клиенты, useAuth, usePermissions
- Формы объектов, аналитика, отчёты

### frontend-contractor (17.58% строк, 42.22% ветвлений)

**Хорошо покрыто:**
- LoginForm, InspectionInviteCard, InspectionInvitesWidget
- formatters, useDebounce, cn

**Слабо покрыто:**
- Дефекты, споры, осмотры
- Страницы и формы

### frontend-admin (6.46% строк, 31.81% ветвлений)

**Хорошо покрыто:**
- LoginForm, formatters, cn

**Слабо покрыто:**
- Почти все компоненты админки (UsersTable, ImportWizard, UserForm и др.)

### Запуск тестов frontend с покрытием

```bash
cd frontend-inspector && npm run test:coverage
cd frontend-contractor && npm run test:coverage
cd frontend-admin && npm run test:coverage
```

---

## Рекомендации

1. **Backend:** Добавить тесты для `notifications/tasks.py`, `notifications/services.py`, `reports/generators/xlsx.py`.
2. **frontend-inspector:** Увеличить покрытие страниц и API-хуков.
3. **frontend-contractor:** Добавить тесты для модулей дефектов и споров.
4. **frontend-admin:** Приоритет — тесты для компонентов админки (сейчас ~6% покрытия).
5. **Целевые значения:** 70–80% для критичных модулей; backend уже близок к 73%.
