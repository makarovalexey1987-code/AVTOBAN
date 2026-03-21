# Routing Contract

Единый стандарт маршрутизации для всех SPA-приложений проекта AVTO_DEF.

## Схема URL


| SPA                 | basename      | Полный URL                        |
| ------------------- | ------------- | --------------------------------- |
| frontend-admin     | `/admin`      | `https://domain.com/admin/*`      |
| frontend-inspector  | `/inspector`  | `https://domain.com/inspector/*`  |
| frontend-contractor | `/contractor` | `https://domain.com/contractor/*` |


## Правила маршрутизации

### 1. BrowserRouter с basename

Каждое SPA использует `BrowserRouter` с явным `basename`:

```tsx
const BASENAME = '/admin'; // или /inspector, /contractor

<BrowserRouter basename={BASENAME}>
  {children}
</BrowserRouter>
```

### 2. Относительные пути

Все пути в маршрутах и навигации — **относительные** (без ведущего `/`):

```tsx
// Правильно
<Navigate to="dashboard" replace />
<Navigate to="login" state={{ from: location }} replace />
<Link to="settings">Настройки</Link>

// Неправильно
<Navigate to="/dashboard" replace />
<Navigate to="/login" state={{ from: location }} replace />
<Link to="/settings">Настройки</Link>
```

Исключение: корневой путь `path: '/'` — остается абсолютным, так как это точка входа в приложение.

### 3. Структура маршрутов

```
/                     → Layout с ProtectedRoute
├── index             → redirect на dashboard
├── dashboard
├── [feature]/*
├── settings
└── ...
login                 → публичный маршрут
*                     → NotFoundPage (catch-all)
```

**Споры:** отдельных маршрутов вида `disputes` / `disputes/:id` нет. Сценарий спора ведётся в карточке дефекта: `defects`, `defects/:id` (и уведомления со ссылкой на тот же путь).

### 4. ErrorBoundary

Все lazy-загружаемые страницы оборачиваются в `ErrorBoundary`:

```tsx
function LazyLoad({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<FullPageSpinner />}>{children}</Suspense>
    </ErrorBoundary>
  );
}
```

ErrorBoundary обрабатывает:

- Ошибки загрузки чанков (`ChunkLoadError`)
- Ошибки рендера компонентов

### 5. ProtectedRoute

Редирект на страницу входа при отсутствии аутентификации:

```tsx
if (!isAuthenticated) {
  return <Navigate to="login" state={{ from: location }} replace />;
}
```

### 6. NotFoundPage

Каждое SPA имеет страницу 404 с навигацией на главную:

```tsx
<Link to="dashboard">На главную</Link>
```

## Конфигурация веб-сервера

Для корректной работы SPA с basename требуется настройка веб-сервера (nginx):

```nginx
location /admin {
    alias /var/www/frontend-admin/dist;
    try_files $uri $uri/ /admin/index.html;
}

location /inspector {
    alias /var/www/frontend-inspector/dist;
    try_files $uri $uri/ /inspector/index.html;
}

location /contractor {
    alias /var/www/frontend-contractor/dist;
    try_files $uri $uri/ /contractor/index.html;
}
```

## Пути API и медиа (не под basename)

Запросы на **`/api/*`** и **`/media/*`** идут с **корня сайта**, не под `/inspector` и т.д. В dev Vite и в nginx на проде для них настраиваются отдельный proxy / upstream на backend. Неверная выдача медиа часто связана с тем, что nginx отдаёт не тот каталог на диске; раздачу `/media/` нужно согласовать с `MEDIA_ROOT` Django (см. `docker/nginx/nginx.conf`).

### Медиа осмотра (API)

Базовый префикс: **`/api/v1/inspections/{inspection_id}/media/`** (не под basename SPA).

| Метод | Путь | Поведение |
|-------|------|-----------|
| GET | `.../media/` | Сводный список: медиа самого осмотра (`source`: `inspection`, `storage`: `inspection`) и медиа дефектов, привязанных к осмотру через `InspectionDefect` (`source`: `defect`, `storage`: `defect`). Доступно в любом статусе осмотра (в т.ч. после завершения — только просмотр). |
| POST | `.../media/` | Загрузка файла (multipart: `file`, `file_type`, опционально `description`). **Только** при статусе осмотра `IN_PROGRESS`. Иначе **403**. |
| DELETE | `.../media/{media_id}/` | Удаление записи **только** из медиа осмотра (`InspectionMedia`), не файлов дефекта. **Только** при `IN_PROGRESS`. Иначе **403**. |

URL файлов в JSON — относительные пути под **`/media/`** (корень сайта), как для остальных медиа-эндпоинтов выше.

## Vite конфигурация

В `vite.config.ts` каждого SPA необходимо установить `base`:

```ts
export default defineConfig({
  base: '/admin/', // или /inspector/, /contractor/
  // ...
});
```

## Checklist при добавлении нового маршрута

- Путь относительный (без `/` в начале)
- Страница обернута в `LazyLoad` (lazy + ErrorBoundary + Suspense)
- Редиректы используют относительные пути
- Ссылки (`<Link>`) используют относительные пути

