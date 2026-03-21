# Frontend-admin — описание

Административная панель проекта AVTO_DEF. SPA на React с авторизацией только для пользователей с ролью администратора, управлением пользователями, справочниками, сроками, импортом/экспортом, аудитом и настройками системы.

---

## 1. Технологический стек

| Категория | Технологии |
|-----------|------------|
| **Сборка** | Vite 5, TypeScript 5 |
| **UI** | React 18 |
| **Маршрутизация** | react-router-dom 6 |
| **Запросы и кэш** | TanStack React Query 5, Axios |
| **Состояние** | Zustand 5 (persist), React Context (Auth) |
| **Формы** | react-hook-form, @hookform/resolvers, Zod |
| **Стили** | Tailwind CSS 3, PostCSS, Autoprefixer |
| **Иконки и графики** | lucide-react, recharts |
| **Утилиты** | clsx, tailwind-merge |
| **Тесты** | Vitest, Testing Library, jsdom |

---

## 2. Конфигурация и окружение

- **Алиас импортов:** `@` → `./src`
- **Dev-сервер:** порт **3002**
- **Прокси API:** запросы к `/api` проксируются на `process.env.API_PROXY_TARGET` (по умолчанию `http://localhost:8000`)
- **Базовый путь:** `process.env.VITE_BASE_PATH` или `/`

---

## 3. Структура проекта

```
frontend-admin/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json, tsconfig.node.json
└── src/
    ├── main.tsx              # Точка входа приложения
    ├── App.tsx                # Корневой компонент (Providers + AppRouter)
    ├── index.css
    ├── vite-env.d.ts
    ├── app/
    │   ├── providers/         # AuthProvider, QueryProvider, ThemeProvider
    │   ├── router/            # Маршруты, ProtectedRoute
    │   └── store/             # authStore, uiStore (Zustand)
    ├── pages/
    │   ├── LoginPage.tsx
    │   └── DashboardPage.tsx
    ├── features/
    │   ├── auth/              # Логин, API, типы
    │   └── admin/             # Страницы и компоненты админ-раздела
    ├── shared/
    │   ├── api/               # HTTP-клиент, endpoints, типы
    │   ├── hooks/             # useAuth, useDebounce, useMediaQuery, usePermissions, useTheme и др.
    │   ├── lib/               # cn, formatters
    │   ├── types/             # Общие типы (user и др.)
    │   └── ui/                # Кнопки, инпуты, карточки, таблица, модалки, layout и др.
    ├── styles/
    │   └── globals.css
    └── test/
        ├── setup.ts
        ├── test-utils.tsx
        └── mocks/data.ts
```

---

## 4. Точка входа и провайдеры

- **Цепочка запуска:** `index.html` → `src/main.tsx` → рендер `<App />`.
- **App.tsx:** оборачивает приложение в `<Providers>` и рендерит `<AppRouter />`.
- **Порядок провайдеров:** `BrowserRouter` → `QueryProvider` (React Query) → `ThemeProvider` → `AuthProvider`.

---

## 5. Маршрутизация

- **Библиотека:** react-router-dom (Routes, Route).
- **Корень:** пути `"/"` и `"*"` перенаправляются на `"/admin"` (Navigate replace).
- **Публичный маршрут:** `/login` → `LoginPage`.
- **Защищённая зона:** путь `/admin`, layout `AppLayout`, обёртка `ProtectedRoute` (проверка `isAuthenticated` и `isAdmin` из `useAuthContext`; при отсутствии прав — редирект на `/login`).

### Вложенные маршруты под `/admin`

| Путь | Страница | Назначение |
|------|----------|------------|
| `/admin` (index) | AdminDashboardPage | Главная панель админки |
| `users` | UsersPage | Список пользователей |
| `users/new` | UserCreatePage | Создание пользователя |
| `users/:id` | UserDetailPage | Просмотр пользователя |
| `users/:id/edit` | UserEditPage | Редактирование пользователя |
| `dictionaries` | DictionariesPage | Справочники |
| `deadlines` | DeadlinesPage | Настройка сроков |
| `import` | ImportPage | Импорт данных |
| `export` | ExportPage | Экспорт данных |
| `audit` | AuditPage | Журнал аудита |
| `settings` | SettingsPage | Настройки системы |

**Layout:** `AppLayout` (Header, Sidebar, MobileDrawer, Breadcrumbs, `<Outlet />`, MobileNav). Адаптив: на мобильных — drawer и нижняя навигация.

---

## 6. Управление состоянием

### Zustand (persist)

- **authStore** (`auth-storage`): `user`, `isAuthenticated`, `isLoading`, `setUser`, `setLoading`, `logout`.
- **uiStore** (`ui-storage`): `theme` (light/dark), `sidebarOpen`, `setTheme`, `toggleSidebar`, `setSidebarOpen`; при восстановлении темы класс `dark` вешается на `document.documentElement`.

### React Context

- **AuthProvider:** `user`, `isAuthenticated`, `isLoading`, `isAdmin`, `login`, `logout`; при инициализации вызывается `checkAuth()` из хука `useAuth`.

### Серверное состояние

- **TanStack React Query:** staleTime 5 мин, gcTime 10 мин, retry 1, refetchOnWindowFocus: false.

---

## 7. Ключевые компоненты и экраны

### Общая оболочка (shared/ui)

- **Базовые:** Button, Input, Card, Modal, Table, Badge, Spinner, Breadcrumbs.
- **Layout:** AppLayout, Header, Sidebar, MobileNav, MobileDrawer, PageLayout.

### Фича admin (страницы)

- AdminDashboardPage, UsersPage, UserCreatePage, UserDetailPage, UserEditPage.
- DictionariesPage, DeadlinesPage, ImportPage, ExportPage, AuditPage, SettingsPage.

### Фича admin (компоненты)

- UsersTable, UserForm, RoleAssignmentForm.
- DictionaryEditor, StatusTransitionMatrix, DeadlineRulesForm.
- ImportWizard, ExportBuilder, AuditLogViewer, SystemSettings.

### Авторизация

- LoginPage, LoginForm (features/auth); API и типы в `features/auth`.

---

## 8. Скрипты (package.json)

| Скрипт | Назначение |
|--------|------------|
| `npm run dev` | Запуск dev-сервера (Vite) |
| `npm run build` | Сборка (tsc + vite build) |
| `npm run preview` | Просмотр собранного билда |
| `npm run lint` | ESLint |
| `npm run format` | Prettier по `src/**/*.{ts,tsx,css}` |
| `npm run test` | Vitest в watch-режиме |
| `npm run test:run` | Vitest один прогон |
| `npm run test:coverage` | Vitest с отчётом покрытия |

---

## 9. Тестирование

- **Среда:** Vitest, jsdom, Testing Library.
- **Setup:** `src/test/setup.ts`, `src/test/test-utils.tsx`, моки в `src/test/mocks/data.ts`.
- **Покрытие:** v8, отчёт в text, json, html; исключены тесты, провайдеры, роутер, часть shared-модулей (см. `vite.config.ts`).

---

*Документ описывает текущее состояние приложения frontend-admin в проекте AVTO_DEF.*
