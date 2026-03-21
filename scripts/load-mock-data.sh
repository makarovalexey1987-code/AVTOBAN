#!/bin/bash
# Загрузка моковых данных в проект AVTO_DEF (Docker).
# Запуск из корня проекта: ./scripts/load-mock-data.sh
# С очисткой: ./scripts/load-mock-data.sh --clear

set -e
COMPOSE_OPTS="-f docker/docker-compose.yml -f docker/docker-compose.dev.yml"

echo "Миграции БД..."
docker compose $COMPOSE_OPTS exec -T backend python manage.py migrate --noinput

echo "Загрузка справочников и моковых данных..."
docker compose $COMPOSE_OPTS exec -T backend python manage.py load_mock_data "$@"

echo "Моковые данные загружены."
