# UI States Contract

Стандарт UI-состояний для всех SPA приложений проекта AVTO_DEF.

## Обзор компонентов

| Компонент | Назначение | Расположение |
|-----------|------------|--------------|
| `FullPageSpinner` | Начальная загрузка страницы | `src/shared/ui/Spinner.tsx` |
| `InlineSpinner` | Частичная загрузка (кнопки, секции) | `src/shared/ui/Spinner.tsx` |
| `Spinner` | Базовый спиннер | `src/shared/ui/Spinner.tsx` |
| `ErrorBoundary` | Route-level обработка ошибок | `src/shared/ui/ErrorBoundary.tsx` |
| `ErrorFallback` | UI для отображения ошибок | `src/shared/ui/ErrorBoundary.tsx` |
| `EmptyState` | Пустые списки/данные | `src/shared/ui/EmptyState.tsx` |
| `Toast` | Transient уведомления | `src/shared/ui/Toast.tsx` |

---

## 1. FullPageSpinner

Используется для полноэкранной загрузки при первоначальной загрузке страницы или lazy-loaded компонентов.

### Props

```typescript
interface FullPageSpinnerProps {
  message?: string;  // Опциональное сообщение под спиннером
}
```

### Использование

```tsx
import { FullPageSpinner } from '@/shared/ui';

// В роутере для lazy-loaded страниц
<Suspense fallback={<FullPageSpinner />}>
  <LazyPage />
</Suspense>

// С сообщением
<FullPageSpinner message="Загрузка данных..." />
```

---

## 2. InlineSpinner

Используется для частичной загрузки внутри компонентов (кнопки, секции, формы).

### Props

```typescript
interface InlineSpinnerProps {
  size?: 'sm' | 'md';      // Размер спиннера (по умолчанию 'sm')
  message?: string;         // Опциональный текст рядом со спиннером
  className?: string;       // Дополнительные CSS классы
}
```

### Использование

```tsx
import { InlineSpinner } from '@/shared/ui';

// В кнопке при загрузке
<Button disabled={isLoading}>
  {isLoading ? <InlineSpinner message="Сохранение..." /> : 'Сохранить'}
</Button>

// В секции
{isLoading && <InlineSpinner size="md" message="Обновление списка..." />}
```

---

## 3. Spinner

Базовый компонент спиннера для кастомных сценариев.

### Props

```typescript
interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';  // Размер (по умолчанию 'md')
  className?: string;          // Дополнительные CSS классы
}
```

### Размеры

| Размер | Ширина/Высота |
|--------|---------------|
| `sm` | 16px (h-4 w-4) |
| `md` | 32px (h-8 w-8) |
| `lg` | 48px (h-12 w-12) |

---

## 4. ErrorBoundary

React Error Boundary для перехвата ошибок на уровне маршрутов.

### Props

```typescript
interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;                                    // Кастомный fallback UI
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;  // Callback для логирования
}
```

### Использование

```tsx
import { ErrorBoundary, FullPageSpinner } from '@/shared/ui';

// Паттерн LazyLoad в роутере
function LazyLoad({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<FullPageSpinner />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

// С кастомным fallback
<ErrorBoundary fallback={<CustomErrorPage />}>
  <MyComponent />
</ErrorBoundary>

// С логированием ошибок
<ErrorBoundary onError={(error, info) => logToService(error, info)}>
  <MyComponent />
</ErrorBoundary>
```

### Обработка сетевых ошибок

ErrorBoundary автоматически определяет ошибки загрузки chunk'ов (code splitting) и предлагает перезагрузить страницу.

---

## 5. ErrorFallback

Переиспользуемый компонент для отображения ошибок. Экспортируется для использования в кастомных сценариях.

### Props

```typescript
interface ErrorFallbackProps {
  error: Error;             // Объект ошибки
  onRetry?: () => void;     // Callback для повторной попытки
  className?: string;       // Дополнительные CSS классы
}
```

### Использование

```tsx
import { ErrorFallback } from '@/shared/ui';

// Для API ошибок
if (error) {
  return <ErrorFallback error={error} onRetry={refetch} />;
}
```

---

## 6. EmptyState

Отображение пустого состояния для списков и данных.

### Props

```typescript
interface EmptyStateProps {
  icon?: ReactNode;        // Иконка (из lucide-react)
  title: string;           // Заголовок
  description?: string;    // Описание
  action?: ReactNode;      // Кнопка действия
  className?: string;      // Дополнительные CSS классы
}
```

### Использование

```tsx
import { EmptyState, Button } from '@/shared/ui';
import { FileX } from 'lucide-react';

<EmptyState
  icon={<FileX className="h-8 w-8" />}
  title="Нет дефектов"
  description="Создайте первый дефект для начала работы"
  action={<Button onClick={onCreateDefect}>Создать дефект</Button>}
/>
```

---

## 7. Toast

Transient уведомления для временных сообщений об успехе, ошибках, предупреждениях.

### Типы

```typescript
type ToastType = 'success' | 'error' | 'warning' | 'info';
```

### Props

```typescript
interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;  // мс, по умолчанию 5000
  onClose: (id: string) => void;
}
```

### Использование с ToastContainer

```tsx
import { ToastContainer } from '@/shared/ui';

// В корневом компоненте
function App() {
  const [toasts, setToasts] = useState([]);

  const addToast = (toast) => {
    setToasts(prev => [...prev, { ...toast, id: nanoid() }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <>
      <AppContent />
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </>
  );
}

// Показать toast
addToast({ type: 'success', title: 'Сохранено', message: 'Данные успешно сохранены' });
addToast({ type: 'error', title: 'Ошибка', message: 'Не удалось сохранить данные' });
```

---

## Паттерны использования

### Загрузка страницы

```tsx
// routes.tsx
function LazyLoad({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<FullPageSpinner />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

const routes = [
  { path: '/defects', element: <LazyLoad><DefectsPage /></LazyLoad> },
];
```

### Загрузка данных на странице

```tsx
function DefectsPage() {
  const { data, isLoading, error, refetch } = useDefects();

  if (isLoading) return <FullPageSpinner message="Загрузка дефектов..." />;
  if (error) return <ErrorFallback error={error} onRetry={refetch} />;
  if (!data?.length) {
    return (
      <EmptyState
        icon={<FileX className="h-8 w-8" />}
        title="Нет дефектов"
        action={<Button>Создать дефект</Button>}
      />
    );
  }

  return <DefectsList defects={data} />;
}
```

### Частичная загрузка в секции

```tsx
function DefectFilters({ onApply }) {
  const [isApplying, setIsApplying] = useState(false);

  return (
    <Button onClick={handleApply} disabled={isApplying}>
      {isApplying ? <InlineSpinner message="Применение..." /> : 'Применить'}
    </Button>
  );
}
```

---

## Checklist внедрения

- [x] `FullPageSpinner` используется в `LazyLoad` wrapper во всех SPA
- [x] `ErrorBoundary` оборачивает все lazy-loaded маршруты
- [x] `ErrorFallback` экспортируется для использования в API-ошибках
- [x] `InlineSpinner` добавлен во все SPA
- [x] `EmptyState` доступен для пустых списков
- [x] `Toast` экспортируется для transient уведомлений

---

## Применимость по SPA

| Компонент | frontend-admin | frontend-inspector | frontend-contractor |
|-----------|:--------------:|:------------------:|:-------------------:|
| FullPageSpinner | ✅ | ✅ | ✅ |
| InlineSpinner | ✅ | ✅ | ✅ |
| ErrorBoundary | ✅ | ✅ | ✅ |
| ErrorFallback | ✅ | ✅ | ✅ |
| EmptyState | ✅ | ✅ | ✅ |
| Toast | ✅ | ✅ | ✅ |
