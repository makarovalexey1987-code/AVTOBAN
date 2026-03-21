# Журнал изменений AVTO_DEF

## [Unreleased]

### Изменено

- Спор встроен в жизненный цикл дефекта: удалён модуль `apps.disputes` и API `/api/v1/disputes/*`. Инициация: `POST /api/v1/defects/{id}/dispute/`, решение куратора: `POST /api/v1/defects/{id}/resolve-dispute/`. Данные спора на модели `Defect`, справочник причин — `defect_dispute_reasons` (миграции `defects` 0004–0005).
- Уведомления: поле `notifications.related_object_id` переведено на `VARCHAR(255)`, чтобы GenericForeignKey корректно ссылался на сущности с UUID (в т.ч. `Defect`); иначе при создании уведомления по спору возникала ошибка БД (500).

## [0.1.0] — 2025-03-13

### Добавлено

**Backend**

- Базовая структура Django-приложения с модулями: users, objects, defects, inspections, disputes, notifications, reports, analytics, adminpanel
- JWT-аутентификация (Simple JWT) с поддержкой cookies
- Модели: User, Role, Object, Contractor, Defect, Inspection, Dispute, Notification
- REST API для всех основных сущностей
- Интеграция с PostgreSQL, Redis, RabbitMQ, MinIO
- Celery для асинхронных задач
- OpenAPI-документация (drf-spectacular) по адресу /api/docs

**Frontend**

- Интерфейс инспектора (React 18, Vite, TypeScript)
- Интерфейс подрядчика (React 18, Vite, TypeScript)
- Дашборд с виджетами и сводками
- Реестр объектов с фильтрацией и поиском
- Управление дефектами: создание, редактирование, статусы
- Осмотры: создание, участники, акты
- Споры: создание, комментарии
- Аналитика: срезы, графики
- Административная панель: пользователи, справочники, настройки

**Инфраструктура**

- Docker Compose для разработки и production
- Nginx как reverse proxy
- Конфигурация для SSL (Let's Encrypt)

**Документация**

- README с описанием и быстрым стартом
- Руководство разработчика
- Описание API
- Руководство по развертыванию
- Руководства пользователей: инспектор, подрядчик, администратор
- Схема базы данных с Mermaid-диаграммой

### Технические детали

- Python 3.11, Django 5
- React 18, Vite 5
- PostgreSQL 15, Redis 7, RabbitMQ 3, MinIO
