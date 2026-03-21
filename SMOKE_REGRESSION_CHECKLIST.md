# Smoke & Regression Checklist

Чек-лист для быстрой валидации работоспособности dev-стенда перед релизом или после деплоя.

---

## Оглавление

1. [Ручные smoke-проверки](#ручные-smoke-проверки)
2. [Автоматические smoke-тесты (E2E)](#автоматические-smoke-тесты-e2e)
3. [Runbook: запуск стенда](#runbook-запуск-стенда)
4. [Runbook: запуск тестов](#runbook-запуск-тестов)

---

## Ручные smoke-проверки

### Общие проверки (все SPA)

| # | Проверка | Inspector | Contractor | Admin |
|---|----------|:---------:|:----------:|:-----:|
| 1 | Открытие страницы логина | [ ] | [ ] | [ ] |
| 2 | Успешный вход (валидные credentials) | [ ] | [ ] | [ ] |
| 3 | Ошибка входа (неверный пароль) | [ ] | [ ] | [ ] |
| 4 | Редирект на login при отсутствии токена | [ ] | [ ] | [ ] |
| 5 | Logout (выход из системы) | [ ] | [ ] | [ ] |
| 6 | Сайдбар/навигация видна после входа | [ ] | [ ] | [ ] |
| 7 | Переход по меню (минимум 2 пункта) | [ ] | [ ] | [ ] |
| 8 | Кнопка «Назад» браузера работает | [ ] | [ ] | [ ] |
| 9 | Deep link после F5 (refresh) работает | [ ] | [ ] | [ ] |
| 10 | Нет JS-ошибок в консоли | [ ] | [ ] | [ ] |

### Inspector (frontend-inspector)

| # | Проверка | Статус |
|---|----------|:------:|
| 11 | Список дефектов загружается | [ ] |
| 12 | Фильтрация дефектов по статусу | [ ] |
| 13 | Создание нового дефекта (форма открывается) | [ ] |
| 14 | Детальная карточка дефекта открывается | [ ] |
| 15 | Список объектов загружается | [ ] |
| 16 | Детальная карточка объекта открывается | [ ] |
| 17 | Пустой список отображает EmptyState | [ ] |
| 18 | Ошибка API показывает ErrorFallback | [ ] |

### Contractor (frontend-contractor)

| # | Проверка | Статус |
|---|----------|:------:|
| 19 | Dashboard загружается | [ ] |
| 20 | Список назначенных дефектов | [ ] |
| 21 | Принятие дефекта в работу | [ ] |
| 22 | Отправка решения (форма открывается) | [ ] |
| 23 | Детальная карточка дефекта открывается | [ ] |
| 24 | Пустой список отображает EmptyState | [ ] |
| 25 | Ошибка API показывает ErrorFallback | [ ] |

### Admin (frontend-admin)

| # | Проверка | Статус |
|---|----------|:------:|
| 26 | Dashboard/главная страница загружается | [ ] |
| 27 | Список пользователей загружается | [ ] |
| 28 | Создание пользователя (форма открывается) | [ ] |
| 29 | Редактирование пользователя | [ ] |
| 30 | Справочники (dictionaries) загружаются | [ ] |
| 31 | Добавление элемента в справочник | [ ] |
| 32 | Пустой список отображает EmptyState | [ ] |
| 33 | Ошибка API показывает ErrorFallback | [ ] |

### Backend / API

| # | Проверка | Статус |
|---|----------|:------:|
| 34 | Health check (`/api/health/`) отвечает 200 | [ ] |
| 35 | Auth login endpoint работает | [ ] |
| 36 | Swagger/OpenAPI доступен (`/api/docs/`) | [ ] |
| 37 | Миграции применены (нет pending) | [ ] |
| 38 | Celery worker запущен | [ ] |
| 39 | Redis/RabbitMQ доступен | [ ] |
| 40 | Осмотр: медиа — загрузка/удаление только в статусе «В процессе»; в завершённом осмотре список медиа (осмотр + дефекты) доступен для просмотра | [ ] |

---

## Автоматические smoke-тесты (E2E)

Все автоматические тесты расположены в `e2e/specs/smoke.spec.ts`.

### Покрытие по категориям

| Категория | Тесты | Статус |
|-----------|-------|:------:|
| **Login** | Вход в Inspector, Contractor, Admin | Автоматизировано |
| **Navigation** | Переход между страницами и back | Автоматизировано |
| **Deep Link** | Прямой доступ к URL после reload | Автоматизировано |
| **401 Token Expired** | Редирект на login при невалидном токене | Автоматизировано |
| **500 Backend Error** | Отображение ошибки при 500 от API | Автоматизировано |
| **Empty States** | Пустой список, 404 на детальной странице | Автоматизировано |

### Детальный список автоматических тестов

```
e2e/specs/smoke.spec.ts
├── Smoke: Login
│   ├── inspector login and redirect to dashboard
│   ├── contractor login and redirect to dashboard
│   └── admin login and redirect to admin panel
├── Smoke: Navigation Inspector
│   ├── navigate defects -> objects -> back
│   └── navigate to defect detail and back to list
├── Smoke: Navigation Contractor
│   ├── navigate dashboard -> defects -> back
│   └── navigate to defect detail and back
├── Smoke: Navigation Admin
│   ├── navigate users -> dictionaries -> back
│   └── navigate to user detail and back to list
├── Smoke: Deep Link
│   ├── inspector deep link to defects after reload
│   ├── contractor deep link to defect detail after reload
│   └── admin deep link to dictionaries after reload
├── Smoke: 401 Token Expired
│   ├── inspector 401 redirects to login
│   ├── contractor 401 redirects to login
│   └── admin 401 redirects to login
├── Smoke: 500 Backend Error
│   ├── inspector shows error state on 500
│   ├── contractor shows error state on 500
│   └── admin shows error state on 500
└── Smoke: Empty States
    ├── inspector empty defects list
    ├── contractor empty defects list
    ├── admin empty users list
    ├── inspector empty defect detail (404)
    └── admin empty object detail (404)
```

### Существующие функциональные тесты (e2e/specs/)

| Файл | Описание |
|------|----------|
| `auth.spec.ts` | Аутентификация, protected routes |
| `admin.spec.ts` | Создание пользователя в админке |
| `inspector.spec.ts` | Создание дефекта, подтверждение решения |
| `contractor.spec.ts` | Принятие дефекта, отправка решения |
| `defect-lifecycle.spec.ts` | Полный цикл дефекта (create → accept → resolve → confirm) |
| `dictionaries.spec.ts` | CRUD справочников |
| `objects.spec.ts` | CRUD объектов |

---

## Runbook: запуск стенда

### Требования

- Docker Desktop (Windows/Mac) или Docker + Docker Compose (Linux)
- Node.js 18+ (для локальной разработки фронтенда)
- Git

### 1. Клонирование и первоначальная настройка

```bash
git clone <repo-url> AVTO_DEF
cd AVTO_DEF

# Копирование .env файлов
cp .env.example .env.dev
cp docker/.env.example docker/.env
cp e2e/.env.example e2e/.env
```

### 2. Запуск dev-стенда через Docker Compose

```bash
# Сборка и запуск всех сервисов
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d

# Или через Makefile (если установлен make)
make dev
```

### 3. Миграции и тестовые данные

```bash
# Применение миграций
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py migrate --noinput

# Загрузка справочников и моковых данных
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml run --rm --no-deps backend python manage.py load_mock_data --clear

# Или через Makefile
make migrate
make seed
make mock
```

### 4. Проверка доступности сервисов

| Сервис | URL | Credentials |
|--------|-----|-------------|
| Inspector SPA | http://localhost:3000 | inspector@example.com / inspector123 |
| Contractor SPA | http://localhost:3001 | contractor@example.com / contractor123 |
| Admin SPA | http://localhost:3002 | admin@example.com / admin123 |
| Backend API | http://localhost:8000/api/v1/ | - |
| Swagger | http://localhost:8000/api/docs/ | - |
| MinIO Console | http://localhost:9001 | minioadmin / minioadmin |
| RabbitMQ | http://localhost:15672 | guest / guest |

### 5. Остановка стенда

```bash
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml down

# Или через Makefile
make down
```

---

## Runbook: запуск тестов

### E2E тесты (Playwright)

```bash
# Установка зависимостей (один раз)
cd e2e
npm ci
npx playwright install

# Запуск всех тестов
npx playwright test

# Запуск только smoke-тестов
npx playwright test smoke.spec.ts

# Запуск тестов для конкретного SPA
npx playwright test --project=inspector
npx playwright test --project=contractor
npx playwright test --project=admin

# Запуск в UI-режиме (для отладки)
npx playwright test --ui

# Генерация HTML-отчета
npx playwright test --reporter=html
npx playwright show-report
```

### Переменные окружения для E2E

Создайте файл `e2e/.env` (скопируйте из `e2e/.env.example`):

```env
BASE_URL=http://localhost:3000
CONTRACTOR_URL=http://localhost:3001
ADMIN_URL=http://localhost:3002
```

### Backend тесты (pytest)

```bash
# Через Docker
docker compose exec backend pytest --cov=apps -v

# Или через Makefile
make test-backend
```

### Frontend unit-тесты (Vitest)

```bash
# Inspector
cd frontend-inspector && npm run test:run

# Contractor
cd frontend-contractor && npm run test:run

# Admin
cd frontend-admin && npm run test:run

# Или через Makefile
make test-frontend
```

### Запуск всех тестов

```bash
make test
```

---

## Критерии прохождения smoke-тестов

### Блокирующие (P0)

Если хотя бы один из этих тестов не проходит — релиз блокируется:

- [ ] Логин во всех 3 SPA
- [ ] Редирект на login при 401
- [ ] Health check backend
- [ ] Список дефектов загружается (Inspector)
- [ ] Список назначенных дефектов (Contractor)

### Критичные (P1)

Требуют исправления до релиза, но не блокируют hotfix:

- [ ] Навигация между страницами
- [ ] Deep link после reload
- [ ] Создание дефекта (Inspector)
- [ ] Отправка решения (Contractor)
- [ ] Создание пользователя (Admin)

### Желательные (P2)

Могут быть отложены на следующий релиз:

- [ ] Справочники (Admin)
- [ ] Пустые состояния
- [ ] Обработка 500 ошибок

---

## История изменений

| Дата | Версия | Изменения |
|------|--------|-----------|
| 2026-03-19 | 1.0 | Первоначальная версия чек-листа |
