# DEV_STAND_TOPOLOGY

Топология локального dev-стенда для трёх React SPA + backend API.

## Текущее состояние

| SPA | Порт | base | localStorage токены | BrowserRouter basename |
|-----|------|------|---------------------|------------------------|
| frontend-inspector | 3000 | `/` | `access_token`, `refresh_token` | `/` (не задан) |
| frontend-contractor | 3001 | `/` | `contractor_access_token`, `contractor_refresh_token` | `/` (не задан) |
| frontend-admin | 3002 | `VITE_BASE_PATH` или `/` | `access_token`, `refresh_token` | `/` (не задан) |

**Проблема:** `frontend-inspector` и `frontend-admin` используют одинаковые ключи localStorage для токенов → конфликт сессий при работе на одном домене.

---

## Целевая схема

### Таблица SPA

| SPA | Порт (dev) | basePath | localStorage prefix | BrowserRouter basename |
|-----|------------|----------|---------------------|------------------------|
| frontend-inspector | 3000 | `/` | `inspector_` | `/` |
| frontend-contractor | 3001 | `/` | `contractor_` | `/` |
| frontend-admin | 3002 | `/` | `admin_` | `/` |

**Ключи localStorage (целевые):**

| SPA | Access Token Key | Refresh Token Key |
|-----|------------------|-------------------|
| frontend-inspector | `inspector_access_token` | `inspector_refresh_token` |
| frontend-contractor | `contractor_access_token` | `contractor_refresh_token` |
| frontend-admin | `admin_access_token` | `admin_refresh_token` |

### Схема проксирования API

Все три SPA проксируют `/api/*` на backend:

```
SPA (localhost:300X) → /api/* → http://localhost:8000
```

**vite.config.ts (унифицированная конфигурация proxy):**

```typescript
proxy: {
  '/api': {
    target: process.env.API_PROXY_TARGET || 'http://localhost:8000',
    changeOrigin: true,
  },
},
```

### Требования к backend

| Параметр | Значение |
|----------|----------|
| URL | `http://localhost:8000` |
| Порт | 8000 |
| API prefix | `/api/` |
| CORS origins | `http://localhost:3000`, `http://localhost:3001`, `http://localhost:3002` |
| ALLOWED_HOSTS | `localhost`, `127.0.0.1`, `backend` |

---

## Схема запуска (dev-режим)

### Вариант 1: Запуск через npm (без Docker)

```bash
# Терминал 1: Backend (Django)
cd backend
python manage.py runserver 0.0.0.0:8000

# Терминал 2: frontend-inspector
cd frontend-inspector
npm run dev

# Терминал 3: frontend-contractor
cd frontend-contractor
npm run dev

# Терминал 4: frontend-admin
cd frontend-admin
npm run dev
```

### Вариант 2: PowerShell (параллельный запуск)

```powershell
# Запуск всех SPA + backend одной командой
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python manage.py runserver 0.0.0.0:8000"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend-inspector; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend-contractor; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend-admin; npm run dev"
```

### Вариант 3: Docker Compose (рекомендуемый)

```bash
make dev
```

или напрямую:

```bash
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d
```

**Результат:**
- Backend API: http://localhost:8000
- Frontend Inspector: http://localhost:3000
- Frontend Contractor: http://localhost:3001
- Frontend Admin: http://localhost:3002
- MinIO Console: http://localhost:9001
- RabbitMQ Management: http://localhost:15672

### OneDrive / синхронизируемый каталог и SPA в Docker

Если репозиторий лежит в **OneDrive** (или другом облачном/sync-пути), **bind-mount** вида `../frontend-inspector:/app` в контейнере часто приводит к сбоям при обходе дерева файловой системы: Vite/esbuild вызывают `scandir`, в логах появляются **`ENOMEM`** / **`cannot allocate memory`**, контейнеры **`frontend-inspector`** / **`frontend-admin`** уходят в **`Restarting`**, на хосте **`ERR_CONNECTION_REFUSED`** на :3000 / :3002. Это тот же класс проблем, что и у backend с bind `../backend:/app` в основном compose.

**Рекомендации:**

| Сценарий | Действие |
|----------|----------|
| Дефолтный `docker/docker-compose.yml` | Исходники SPA **копируются в образ** при `build`; bind к хосту **отключён**. После правок кода: `docker compose -f docker/docker-compose.yml build frontend-inspector` (и аналогично другие SPA), затем `up -d`. |
| Hot reload, как раньше, **без** OneDrive | Доп. файл: `docker compose -f docker/docker-compose.yml -f docker/docker-compose.bind-frontend.yml up -d` — снова монтируются исходники + том `node_modules`. |
| Удобная разработка UI на проблемном диске | Запуск **`npm run dev`** на хосте (вариант 1–2), backend остаётся в Docker при необходимости. |

У **`frontend-contractor`** дерево проекта может быть меньше или обход попадает в «удачную» гонку, поэтому один контейнер иногда остаётся в `Up`, пока inspector/admin уже циклятся — поведение несимметрично, причина общая.

---

## Необходимые изменения

### 1. Исправить ключи localStorage в `frontend-inspector`

**Файл:** `frontend-inspector/src/shared/api/client.ts`

```diff
- const ACCESS_TOKEN_KEY = 'access_token';
- const REFRESH_TOKEN_KEY = 'refresh_token';
+ const ACCESS_TOKEN_KEY = 'inspector_access_token';
+ const REFRESH_TOKEN_KEY = 'inspector_refresh_token';
```

### 2. Исправить ключи localStorage в `frontend-admin`

**Файл:** `frontend-admin/src/shared/api/client.ts`

```diff
- const ACCESS_TOKEN_KEY = 'access_token';
- const REFRESH_TOKEN_KEY = 'refresh_token';
+ const ACCESS_TOKEN_KEY = 'admin_access_token';
+ const REFRESH_TOKEN_KEY = 'admin_refresh_token';
```

### 3. (Опционально) Добавить basename в BrowserRouter

Если планируется деплой под подпутями (например, `/admin/`, `/inspector/`), добавить `basename`:

**Файл:** `frontend-admin/src/app/providers/index.tsx`

```diff
- <BrowserRouter>
+ <BrowserRouter basename={import.meta.env.VITE_BASE_PATH || '/'}>
```

---

## Диаграмма архитектуры

```
┌─────────────────────────────────────────────────────────────────┐
│                        localhost                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │  Inspector   │  │  Contractor  │  │    Admin     │           │
│  │   :3000      │  │    :3001     │  │    :3002     │           │
│  │              │  │              │  │              │           │
│  │ inspector_*  │  │ contractor_* │  │   admin_*    │  ← localStorage
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘           │
│         │                 │                 │                    │
│         └────────────────┬┴─────────────────┘                   │
│                          │                                       │
│                    /api/* (proxy)                                │
│                          │                                       │
│                          ▼                                       │
│                  ┌───────────────┐                               │
│                  │   Backend     │                               │
│                  │    :8000      │                               │
│                  │   (Django)    │                               │
│                  └───────┬───────┘                               │
│                          │                                       │
│         ┌────────────────┼────────────────┐                     │
│         ▼                ▼                ▼                     │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐                 │
│  │ PostgreSQL │  │   Redis    │  │   MinIO    │                 │
│  │   :5432    │  │   :6379    │  │   :9000    │                 │
│  └────────────┘  └────────────┘  └────────────┘                 │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Контрольный список перед работой

- [ ] Backend запущен и доступен на http://localhost:8000
- [ ] PostgreSQL, Redis, MinIO запущены (если используется Docker)
- [ ] Ключи localStorage уникальны для каждого SPA
- [ ] CORS настроен для всех трёх портов SPA
- [ ] Proxy `/api` настроен в каждом vite.config.ts
