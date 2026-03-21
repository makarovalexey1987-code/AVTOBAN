# Развертывание AVTO_DEF

## Требования к серверу

| Параметр | Минимум |
|----------|---------|
| CPU | 2 ядра |
| RAM | 4 ГБ |
| Диск | 50 ГБ SSD |
| ОС | Linux (Ubuntu 22.04 LTS, Debian 12) |

Дополнительно: Docker 24+, Docker Compose 2.0+.

## Подготовка сервера

1. Установите Docker и Docker Compose.

2. Создайте директорию для приложения:
   ```
   sudo mkdir -p /opt/avto_def
   sudo chown $USER:$USER /opt/avto_def
   ```

3. Скопируйте проект в `/opt/avto_def`.

4. Создайте файл `.env.production` на основе `.env.example` и заполните значения для production.

## Frontend-приложения

| Приложение | Порт | Путь через Nginx |
|------------|------|------------------|
| frontend-inspector | 3000 | / |
| frontend-contractor | 3001 | /contractor/ |
| frontend-admin | 3002 | /admin-panel/ |

Интерфейс администратора доступен по адресу http://localhost:3002 в режиме разработки или http://localhost/admin-panel/ при использовании Nginx.

## Docker Compose для production

Запуск:

```
cd /opt/avto_def
docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d
```

Перед первым запуском:

1. Примените миграции:
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml exec backend python manage.py migrate --noinput
   ```

2. Соберите статику (если не включено в образ):
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml exec backend python manage.py collectstatic --noinput
   ```

3. Заполните справочники:
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml exec backend python manage.py seed_reference_data
   ```

4. Создайте суперпользователя:
   ```
   docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml exec backend python manage.py createsuperuser
   ```

## SSL и Nginx

### Получение сертификата Let's Encrypt

1. Установите certbot:
   ```
   sudo apt install certbot
   ```

2. Получите сертификат (замените example.com на ваш домен):
   ```
   sudo certbot certonly --standalone -d example.com -d api.example.com
   ```

3. Сертификаты будут в `/etc/letsencrypt/live/example.com/`.

### Настройка Nginx с SSL

Добавьте в конфигурацию Nginx (или в `docker/nginx/`):

```nginx
server {
    listen 443 ssl http2;
    server_name example.com;

    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    location /api/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /admin/ {
        proxy_pass http://backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static/ {
        alias /app/staticfiles/;
    }

    location /media/ {
        alias /app/mediafiles/;
    }

    location / {
        proxy_pass http://frontend-inspector:3000;
        proxy_set_header Host $host;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    location /contractor/ {
        proxy_pass http://frontend-contractor:3001/;
        proxy_set_header Host $host;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    location /admin-panel/ {
        proxy_pass http://frontend-admin:3002/;
        proxy_set_header Host $host;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

server {
    listen 80;
    server_name example.com;
    return 301 https://$server_name$request_uri;
}
```

Смонтируйте директорию с сертификатами в контейнер Nginx (см. `docker-compose.prod.yml`).

## Переменные окружения production

Обязательные переменные в `.env.production`:

```
DEBUG=False
SECRET_KEY=<длинная случайная строка>
ALLOWED_HOSTS=example.com,api.example.com

POSTGRES_DB=avto_def
POSTGRES_USER=avto_def_user
POSTGRES_PASSWORD=<надежный пароль>

REDIS_PASSWORD=<надежный пароль>

RABBITMQ_USER=avto_def_user
RABBITMQ_PASSWORD=<надежный пароль>
RABBITMQ_VHOST=avto_def

MINIO_ROOT_USER=<пользователь>
MINIO_ROOT_PASSWORD=<надежный пароль>
MINIO_BUCKET=avto-def-files

VITE_API_URL=https://example.com/api
VITE_WS_URL=wss://example.com/ws
```

## Резервное копирование

### База данных

Ежедневный бэкап PostgreSQL:

```bash
#!/bin/bash
BACKUP_DIR="/opt/avto_def/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p "$BACKUP_DIR"

docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml exec -T postgres \
  pg_dump -U avto_def_user avto_def | gzip > "$BACKUP_DIR/db_$DATE.sql.gz"
```

Добавьте задачу в cron:
```
0 2 * * * /opt/avto_def/scripts/backup.sh
```

### Файлы (MinIO)

Настройте репликацию или периодическое копирование данных из volume MinIO в отдельное хранилище.

## Восстановление

### Восстановление БД из бэкапа

```bash
gunzip -c /opt/avto_def/backups/db_YYYYMMDD_HHMMSS.sql.gz | \
  docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml exec -T postgres \
  psql -U avto_def_user avto_def
```

### Восстановление после сбоя

1. Остановите сервисы: `docker compose down`
2. Восстановите данные БД (при необходимости)
3. Запустите сервисы: `docker compose up -d`
4. Проверьте логи: `docker compose logs -f`

## Мониторинг

Рекомендуется отслеживать:

- Доступность API (health check)
- Использование CPU и RAM
- Размер БД и дисков
- Очередь Celery
- Логи ошибок Nginx и backend

## Обновление

1. Сделайте бэкап БД.
2. Остановите сервисы: `docker compose down`
3. Обновите код: `git pull`
4. Пересоберите образы: `docker compose build`
5. Запустите сервисы: `docker compose up -d`
6. Примените миграции: `docker compose exec backend python manage.py migrate`
7. Соберите статику (если нужно): `docker compose exec backend python manage.py collectstatic --noinput`
