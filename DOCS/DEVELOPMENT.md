# Руководство разработчика AVTO_DEF

## Требования к окружению

| Компонент | Версия |
|-----------|--------|
| Docker | 20.10+ |
| Docker Compose | 2.0+ |
| Node.js | 20+ (для локальной разработки без Docker) |
| Python | 3.11+ (для локальной разработки без Docker) |
| PostgreSQL | 15+ |
| Redis | 7+ |

## Локальный запуск

### Вариант 1: Docker (рекомендуется)

1. Установите Docker и Docker Compose.

2. Создайте `.env` из `.env.example`:
   ```
   cp .env.example .env
   ```

3. Соберите и запустите сервисы:
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml build
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d
   ```

   > **Примечание**: Фронтенд-контейнеры (inspector, contractor, admin) в dev-режиме отдают предсобранную статику через nginx (без Vite dev server). Это ускоряет запуск контейнеров и снижает потребление ресурсов. После изменений во фронте требуется пересборка образа (см. раздел «Пересборка фронтенда»).

4. Выполните миграции и заполните справочники:
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py migrate
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py seed_reference_data
   ```

5. Создайте суперпользователя (при необходимости):
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py createsuperuser
   ```

6. Загрузите моковые данные (при необходимости):
   - Одной командой (справочники + моковые данные):
     ```
     docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py load_mock_data
     ```
   - Или скриптом из корня проекта (миграции + загрузка):
     - Windows: `.\scripts\load-mock-data.ps1`
     - Linux/macOS: `./scripts/load-mock-data.sh`
   - С очисткой старых моковых данных: `load_mock_data --clear` или скрипт с флагом `-Clear` (PS) / `--clear` (sh). Очистка удаляет объекты, дефекты, осмотры, споры, акты, отчёты, моковых пользователей и подрядчиков (кроме тестового из seed).
   - Моковые данные ориентированы на гарантийный контроль строительства дорожных объектов: автодороги, покрытие, обочины, дефекты с дорожной привязкой (км, пикет), часть дефектов — гарантийные случаи.

### Вариант 2: Локально без Docker

1. Установите PostgreSQL, Redis, RabbitMQ, MinIO.

2. Создайте виртуальное окружение Python:
   ```
   python -m venv backend/venv
   source backend/venv/bin/activate  # Linux/macOS
   backend\venv\Scripts\activate     # Windows
   ```

3. Установите зависимости:
   ```
   pip install -r backend/requirements.txt
   cd frontend-inspector && npm ci
   cd frontend-contractor && npm ci
   ```

4. Настройте переменные окружения в `.env` (DATABASE_URL, REDIS_URL, CELERY_BROKER_URL, MINIO_*).

5. Примените миграции:
   ```
   cd backend && python manage.py migrate
   python manage.py seed_reference_data
   ```

6. Запустите сервисы в отдельных терминалах:
   - Backend: `python manage.py runserver`
   - Celery worker: `celery -A config worker -l INFO`
   - Celery beat: `celery -A config beat -l INFO`
   - Frontend Inspector: `cd frontend-inspector && npm run dev`
   - Frontend Contractor: `cd frontend-contractor && npm run dev`

## Структура кода

### Backend (Django)

```
backend/
├── apps/
│   ├── adminpanel/    # Админ-панель, пользователи, настройки, аудит
│   ├── analytics/     # Виджеты дашборда, срезы аналитики
│   ├── core/          # BaseModel, SoftDeleteModel, management commands
│   ├── defects/       # Дефекты, категории, статусы, шаблоны, спор (поля на Defect)
│   ├── inspections/   # Осмотры, участники, акты
│   ├── notifications/ # Уведомления, шаблоны, эскалации
│   ├── objects/       # Объекты, подрядчики, типы объектов
│   ├── reports/       # Отчеты, акты
│   └── users/         # Пользователи, роли, JWT-аутентификация
├── config/            # settings.py, urls.py, wsgi.py
└── manage.py
```

Каждое приложение содержит:

- `models.py` — модели данных
- `serializers.py` — сериализаторы DRF
- `views.py` / `viewsets.py` — представления
- `urls.py` — маршрутизация
- `services.py` — бизнес-логика (при наличии)
- `permissions.py` — права доступа (при наличии)

### Frontend (React)

```
frontend-inspector/     # Интерфейс инспектора/контролера/админа
frontend-contractor/   # Интерфейс подрядчика
```

Типовая структура модуля:

```
src/
├── app/               # Роутинг, провайдеры
├── features/          # Функциональные модули
│   └── <feature>/
│       ├── api.ts     # API-запросы
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── types.ts
├── shared/            # Общие компоненты, утилиты
└── main.tsx
```

## Git Workflow

1. Ветки: `main` — основная, `develop` — разработка, `feature/*` — фичи.

2. Коммиты: осмысленные сообщения на русском или английском.

3. Перед коммитом:
   - `make lint` — проверка линтерами
   - `make format` — форматирование кода
   - `make test` — запуск тестов

4. Pull Request: описание изменений, прохождение CI.

## Тестирование

### Backend (pytest)

```
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend pytest --cov=apps -v
```

Или локально:
```
cd backend && pytest --cov=apps -v
```

Используются: pytest, pytest-django, factory_boy для тестовых данных.

### Frontend (Jest, React Testing Library)

```
cd frontend-inspector && npm run test -- --watchAll=false
cd frontend-contractor && npm run test -- --watchAll=false
```

### E2E (Playwright)

```
cd e2e && npx playwright test
```

## Пересборка фронтенда

После изменений в коде фронтенда необходимо пересобрать соответствующий образ и перезапустить контейнер:

```bash
# Пересборка одного фронта (например, inspector)
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml build frontend-inspector
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d frontend-inspector

# Пересборка всех фронтов
make frontend-build
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d
```

## Полезные команды

| Действие | Команда |
|----------|---------|
| Открыть shell в backend | `docker compose -f docker/docker-compose.yml exec backend /bin/bash` |
| Создать миграцию | `python manage.py makemigrations` |
| Применить миграции | `python manage.py migrate` |
| Собрать статику | `python manage.py collectstatic` |
| Запустить Celery | `celery -A config worker -l INFO` |
| Запустить Celery Beat | `celery -A config beat -l INFO` |
| Пересобрать фронтенд | `make frontend-build` |

## Отладка

- Django Debug Toolbar подключается при `DEBUG=True`.
- Логи backend: `docker compose -f docker/docker-compose.yml logs -f backend`
- Логи Celery: `docker compose -f docker/docker-compose.yml logs -f celery-worker`
