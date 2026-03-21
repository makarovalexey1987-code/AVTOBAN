# Загрузка моковых данных в проект AVTO_DEF (Docker).
# Запуск из корня проекта: .\scripts\load-mock-data.ps1
# Опционально: .\scripts\load-mock-data.ps1 -Clear

param(
    [switch]$Clear
)

$ComposeFiles = "-f", "docker/docker-compose.yml", "-f", "docker/docker-compose.dev.yml"

Write-Host "Миграции БД..." -ForegroundColor Green
& docker compose $ComposeFiles exec -T backend python manage.py migrate --noinput
if ($LASTEXITCODE -ne 0) {
    Write-Host "Ошибка миграций. Убедитесь, что контейнеры запущены: docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml up -d" -ForegroundColor Red
    exit 1
}

$LoadArgs = @("manage.py", "load_mock_data")
if ($Clear) { $LoadArgs += "--clear" }

Write-Host "Загрузка справочников и моковых данных..." -ForegroundColor Green
& docker compose $ComposeFiles exec -T backend python @LoadArgs
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "Моковые данные загружены." -ForegroundColor Green
