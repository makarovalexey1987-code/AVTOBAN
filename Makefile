.PHONY: help install dev test lint format build up down logs shell migrate seed mock clean frontend-build

DOCKER_COMPOSE = docker compose
BACKEND_CONTAINER = backend
FRONTEND_INSPECTOR_CONTAINER = frontend-inspector
FRONTEND_CONTRACTOR_CONTAINER = frontend-contractor

help:
	@echo "AVTO_DEF - Available commands:"
	@echo ""
	@echo "  install        Install all dependencies"
	@echo "  dev            Start development environment"
	@echo "  test           Run all tests"
	@echo "  lint           Run linters"
	@echo "  format         Format code"
	@echo "  build          Build Docker images"
	@echo "  build-sequential  Build images one by one (при ошибке exporting)"
	@echo "  frontend-build Пересобрать образы фронтенда (inspector, contractor, admin)"
	@echo "  docker-clean   Очистить кэш и неиспользуемые образы Docker"
	@echo "  up             Start docker-compose services"
	@echo "  down           Stop docker-compose services"
	@echo "  logs           Show service logs"
	@echo "  shell          Open shell in backend container"
	@echo "  migrate        Apply database migrations"
	@echo "  seed           Seed reference data"
	@echo "  mock           Generate mock data"
	@echo "  clean          Clean temporary files"
	@echo ""
	@echo "Backend commands:"
	@echo "  test-backend   Run backend tests"
	@echo "  lint-backend   Run backend linters"
	@echo ""
	@echo "Frontend commands:"
	@echo "  test-frontend  Run frontend tests"
	@echo "  lint-frontend  Run frontend linters"

install:
	cd backend && pip install -r requirements.txt
	cd frontend-inspector && npm ci
	cd frontend-contractor && npm ci
	cd frontend-admin && npm ci
	cd e2e && npm ci

dev:
	$(DOCKER_COMPOSE) up -d
	@echo "Development environment started"
	@echo "  Backend API:          http://localhost:8000"
	@echo "  Frontend Inspector:   http://localhost:3000"
	@echo "  Frontend Contractor:  http://localhost:3001"
	@echo "  MinIO Console:        http://localhost:9001"
	@echo "  RabbitMQ Management:  http://localhost:15672"

test: test-backend test-frontend

test-backend:
	$(DOCKER_COMPOSE) exec $(BACKEND_CONTAINER) pytest --cov=apps -v

test-frontend:
	cd frontend-inspector && npm run test:run
	cd frontend-contractor && npm run test:run
	cd frontend-admin && npm run test:run

lint: lint-backend lint-frontend

lint-backend:
	cd backend && flake8 .
	cd backend && black --check .
	cd backend && isort --check-only .

lint-frontend:
	cd frontend-inspector && npm run lint
	cd frontend-inspector && npx prettier --check "src/**/*.{ts,tsx,js,jsx,json,css,scss}"
	cd frontend-contractor && npm run lint
	cd frontend-contractor && npx prettier --check "src/**/*.{ts,tsx,js,jsx,json,css,scss}"

format:
	cd backend && black .
	cd backend && isort .
	cd frontend-inspector && npx prettier --write "src/**/*.{ts,tsx,js,jsx,json,css,scss}"
	cd frontend-contractor && npx prettier --write "src/**/*.{ts,tsx,js,jsx,json,css,scss}"

build:
	$(DOCKER_COMPOSE) build

# Последовательная сборка (решает ошибку "exporting to image" при нехватке ресурсов)
build-sequential:
	$(DOCKER_COMPOSE) build --no-parallel

# Пересборка фронтенд-образов (inspector, contractor, admin)
frontend-build:
	$(DOCKER_COMPOSE) -f docker/docker-compose.yml -f docker/docker-compose.dev.yml build frontend-inspector frontend-contractor frontend-admin

# Очистка Docker (выполнить при ошибках экспорта образов)
docker-clean:
	docker builder prune -af
	docker system prune -af

up:
	$(DOCKER_COMPOSE) up -d

down:
	$(DOCKER_COMPOSE) down

logs:
	$(DOCKER_COMPOSE) logs -f

shell:
	$(DOCKER_COMPOSE) exec $(BACKEND_CONTAINER) /bin/bash

migrate:
	$(DOCKER_COMPOSE) exec $(BACKEND_CONTAINER) python manage.py migrate

seed:
	$(DOCKER_COMPOSE) exec $(BACKEND_CONTAINER) python manage.py seed_reference_data

mock:
	$(DOCKER_COMPOSE) exec $(BACKEND_CONTAINER) python manage.py generate_mock_data

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "node_modules" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "coverage" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "htmlcov" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "dist" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "build" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete 2>/dev/null || true
	find . -type f -name ".coverage" -delete 2>/dev/null || true
