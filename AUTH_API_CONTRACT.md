# AUTH_API_CONTRACT.md

Единый стандарт API/Auth слоя для всех SPA приложений проекта AVTO_DEF.

## 1. Общие параметры

| Параметр | Значение |
|----------|----------|
| `baseURL` | `/api/v1` |
| `timeout` | `30000` (30 секунд) |
| `Content-Type` | `application/json` |

## 2. Token Storage

Каждое SPA использует **уникальные ключи** для хранения токенов в `localStorage`, чтобы избежать конфликтов при одновременной работе в одном браузере:

| SPA | Access Token Key | Refresh Token Key |
|-----|------------------|-------------------|
| frontend-admin | `admin_access_token` | `admin_refresh_token` |
| frontend-inspector | `inspector_access_token` | `inspector_refresh_token` |
| frontend-contractor | `contractor_access_token` | `contractor_refresh_token` |

## 3. Авторизация запросов

- Токен передаётся в заголовке `Authorization: Bearer <token>`
- Запросы с `skipAuth: true` не добавляют токен
- Refresh-запрос всегда отправляется с `skipAuth: true`

## 4. Refresh Token Flow

1. При получении `401 Unauthorized` (и отсутствии `skipAuth`/`_retry`) клиент пытается обновить токен
2. Параллельные запросы во время refresh ставятся в очередь (`refreshSubscribers`)
3. После успешного refresh все запросы из очереди повторяются с новым токеном
4. При неудаче refresh происходит `handleAuthFailure()`

```
┌─────────────┐     401      ┌──────────────┐
│   Request   │─────────────▶│  Is refresh  │
└─────────────┘              │  in progress?│
                             └──────┬───────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
              ┌─────────┐                    ┌─────────────┐
              │   Yes   │                    │     No      │
              └────┬────┘                    └──────┬──────┘
                   │                                │
                   ▼                                ▼
          ┌────────────────┐              ┌─────────────────┐
          │ Add to queue   │              │ Start refresh   │
          └────────────────┘              └────────┬────────┘
                                                   │
                                    ┌──────────────┴──────────────┐
                                    ▼                             ▼
                              ┌───────────┐                ┌────────────┐
                              │  Success  │                │  Failure   │
                              └─────┬─────┘                └──────┬─────┘
                                    │                             │
                                    ▼                             ▼
                          ┌──────────────────┐          ┌──────────────────┐
                          │ Retry all queued │          │ handleAuthFailure│
                          └──────────────────┘          └──────────────────┘
```

## 5. Обработка ошибок

### 5.1 HTTP Status Codes

| Код | Поведение |
|-----|-----------|
| `401` | Попытка refresh token → при неудаче `handleAuthFailure()` |
| `403` | Немедленный `handleAuthFailure()` |
| `5xx` | Возврат ошибки с `isServerError: true`, сообщение: "Внутренняя ошибка сервера. Попробуйте позже." |
| Network Error | Возврат ошибки с `isNetworkError: true`, сообщение: "Ошибка сети. Проверьте подключение к интернету." |

### 5.2 Интерфейс ApiError

```typescript
export interface ApiError extends Error {
  status?: number;        // HTTP статус код
  details?: unknown;      // Дополнительные данные от сервера
  isNetworkError?: boolean;
  isServerError?: boolean;
}
```

### 5.3 Парсинг ответа сервера

Приоритет извлечения сообщения об ошибке:
1. `data.message` (string)
2. `data.detail` (string | array)
3. Поля с массивами/строками (field errors)
4. Fallback: "Ошибка сервера"

## 6. Redirect после Auth Failure

### 6.1 Механизм

`handleAuthFailure()` поддерживает два режима:

1. **С handler'ом** (рекомендуется): вызывается `onAuthFailure` callback, который использует React Router
2. **Fallback**: `window.location.replace('/login')`

### 6.2 Интеграция с React Router

В корневом компоненте приложения:

```typescript
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/shared/api/client';
import { useAuthStore } from '@/app/store/authStore';

function App() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    apiClient.setAuthFailureHandler(() => {
      logout();
      navigate('/login', { replace: true });
    });
  }, [navigate, logout]);

  return <RouterProvider />;
}
```

## 7. API методов клиента

| Метод | Сигнатура |
|-------|-----------|
| `get` | `get<T>(url: string, config?: RequestConfig): Promise<T>` |
| `post` | `post<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T>` |
| `put` | `put<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T>` |
| `patch` | `patch<T>(url: string, data?: unknown, config?: RequestConfig): Promise<T>` |
| `delete` | `delete<T>(url: string, config?: RequestConfig): Promise<T>` |
| `upload` | `upload<T>(url: string, file: File, onProgress?: (progress: number) => void): Promise<T>` |

### contractor-only:
| `uploadMultiple` | `uploadMultiple<T>(url: string, files: File[], onProgress?: (progress: number) => void): Promise<T>` |

## 8. Checklist для новых SPA

- [ ] Задать уникальные `ACCESS_TOKEN_KEY` и `REFRESH_TOKEN_KEY`
- [ ] Вызвать `apiClient.setAuthFailureHandler()` в корневом компоненте
- [ ] Убедиться, что `authStore` синхронизирован с `apiClient.clearTokens()`

---

*Версия: 1.0 | Дата: 2026-03-19*
