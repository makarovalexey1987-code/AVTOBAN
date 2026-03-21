# AVTO_DEF

Система управления дефектами для контроля качества строительных объектов и взаимодействия с подрядчиками.

## Описание системы

AVTO_DEF предназначена для:

- Фиксации дефектов на объектах строительства и ввода в эксплуатацию
- Назначения дефектов подрядчикам и отслеживания сроков устранения
- Организации осмотров с участием инспекторов и представителей подрядчиков
- Управления спорами по дефектам
- Формирования отчетов и аналитики
- Уведомлений и эскалаций при просрочках

В системе предусмотрены роли: Администратор, Инспектор, Контролер качества, Ответственный по объекту, Подрядчик.

## Технологии

| Компонент | Технология |
|-----------|------------|
| Backend | Django 5, Django REST Framework |
| Frontend | React 18, Vite, TypeScript |
| База данных | PostgreSQL 15 |
| Кеширование | Redis 7 |
| Очередь задач | Celery, RabbitMQ |
| Хранилище файлов | MinIO (S3-совместимое) |
| Прокси-сервер | Nginx |
| Контейнеризация | Docker, Docker Compose |

## Быстрый старт с Docker

### Требования

- Docker 20.10+
- Docker Compose 2.0+

### Запуск

1. Клонируйте репозиторий и перейдите в директорию проекта.

2. Создайте файл `.env` на основе `.env.example`:
   ```
   cp .env.example .env
   ```

3. Запустите окружение разработки:
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d
   ```

4. Примените миграции и заполните справочники:
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py migrate
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py seed_reference_data
   ```

5. (Опционально) Создайте суперпользователя и сгенерируйте моковые данные:
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py createsuperuser
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py generate_mock_data
   ```

### Доступные сервисы

| Сервис | URL |
|--------|-----|
| Интерфейс инспектора | http://localhost:3000 |
| Интерфейс подрядчика | http://localhost:3001 |
| Интерфейс администратора | http://localhost:3002 (или http://localhost/admin-panel/ через nginx) |
| Backend API | http://localhost:8000 |
| API документация (Swagger) | http://localhost:8000/api/docs |
| Django Admin | http://localhost:8000/admin |
| MinIO Console | http://localhost:9001 |
| RabbitMQ Management | http://localhost:15672 |

При использовании Nginx (порт 80):

| Сервис | URL |
|--------|-----|
| Интерфейс инспектора | http://localhost/ |
| Интерфейс подрядчика | http://localhost/contractor/ |
| Интерфейс администратора | http://localhost/admin-panel/ |
| API | http://localhost/api/ |

## Структура проекта

```
AVTO_DEF/
├── backend/              # Django-приложение
│   ├── apps/             # Модули приложения
│   │   ├── adminpanel/   # Административная панель
│   │   ├── analytics/    # Аналитика
│   │   ├── core/         # Общие модели и утилиты
│   │   ├── defects/      # Дефекты (в т.ч. сценарий спора в жизненном цикле дефекта)
│   │   ├── inspections/ # Осмотры
│   │   ├── notifications/# Уведомления
│   │   ├── objects/      # Объекты и подрядчики
│   │   ├── reports/      # Отчеты и акты
│   │   └── users/        # Пользователи и аутентификация
│   └── config/           # Конфигурация Django
├── frontend-inspector/   # React-приложение для инспекторов
├── frontend-contractor/  # React-приложение для подрядчиков
├── docker/               # Конфигурация Docker
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   ├── docker-compose.prod.yml
│   ├── backend/
│   ├── frontend-inspector/
│   ├── frontend-contractor/
│   └── nginx/
├── scripts/              # Скрипты развертывания
├── e2e/                   # E2E-тесты (Playwright)
└── DOCS/                  # Документация
```

## Makefile

При наличии Makefile и docker-compose в корне проекта:

| Команда | Описание |
|---------|----------|
| `make help` | Список доступных команд |
| `make dev` | Запуск окружения разработки |
| `make build` | Сборка Docker-образов |
| `make up` | Запуск сервисов |
| `make down` | Остановка сервисов |
| `make migrate` | Применение миграций |
| `make seed` | Заполнение справочников |
| `make mock` | Генерация моковых данных |
| `make test` | Запуск тестов |
| `make lint` | Проверка кода линтерами |

## Документация

- [Руководство разработчика](DOCS/DEVELOPMENT.md)
- [Описание API](DOCS/API.md)
- [Развертывание](DOCS/DEPLOYMENT.md)
- [Руководство инспектора](DOCS/USER_GUIDE_INSPECTOR.md)
- [Руководство подрядчика](DOCS/USER_GUIDE_CONTRACTOR.md)
- [Руководство администратора](DOCS/ADMIN_GUIDE.md)
- [Схема базы данных](DOCS/DATABASE_SCHEMA.md)
- [Журнал изменений](CHANGELOG.md)

## Лицензия

Проприетарное программное обеспечение.
