# E2E тесты AVTO_DEF

## Подготовка окружения

Перед запуском тестов выполните:

```bash
# Запуск сервисов (если ещё не запущены)
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d

# Миграции и тестовые данные (run вместо exec — стабильнее на Windows)
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml exec backend python manage.py migrate --noinput
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml run --rm --no-deps backend python manage.py load_mock_data --clear
```

Команда `load_mock_data --clear` загружает справочники и генерирует моковые данные с предварительной очисткой. Тестовые данные ориентированы на гарантийный контроль дорожных объектов (автодороги, дефекты покрытия, осмотры с километровой привязкой).

Тестовые пользователи (создаются в `seed_reference_data`):

| Роль       | Email                 | Пароль       |
|------------|-----------------------|--------------|
| Инспектор  | inspector@example.com | inspector123 |
| Подрядчик  | contractor@example.com| contractor123|
| Администратор | admin@example.com  | admin123     |

## Запуск тестов

```bash
cd e2e
npm ci
npx playwright install
npx playwright test
```

## Переменные окружения

- `BASE_URL` — интерфейс инспектора (по умолчанию http://localhost:3000)
- `CONTRACTOR_URL` — интерфейс подрядчика (по умолчанию http://localhost:3001)
- `ADMIN_URL` — интерфейс администратора (по умолчанию http://localhost:3002)
