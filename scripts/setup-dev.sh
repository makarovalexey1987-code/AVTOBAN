#!/bin/bash

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_command() {
    if ! command -v "$1" &> /dev/null; then
        log_error "$1 is not installed"
        return 1
    fi
    log_info "$1 is installed: $(command -v $1)"
    return 0
}

log_info "Checking dependencies..."

MISSING_DEPS=0

if ! check_command docker; then
    log_error "Please install Docker: https://docs.docker.com/get-docker/"
    MISSING_DEPS=1
fi

if ! check_command docker-compose && ! docker compose version &> /dev/null; then
    log_error "Please install Docker Compose: https://docs.docker.com/compose/install/"
    MISSING_DEPS=1
fi

if ! check_command node; then
    log_error "Please install Node.js 20+: https://nodejs.org/"
    MISSING_DEPS=1
else
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        log_error "Node.js version must be 18 or higher. Current: $(node -v)"
        MISSING_DEPS=1
    fi
fi

if ! check_command python3; then
    log_error "Please install Python 3.11+: https://www.python.org/downloads/"
    MISSING_DEPS=1
else
    PYTHON_VERSION=$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')
    if [ "$(echo "$PYTHON_VERSION < 3.11" | bc)" -eq 1 ]; then
        log_warn "Python version 3.11+ is recommended. Current: $PYTHON_VERSION"
    fi
fi

if [ $MISSING_DEPS -eq 1 ]; then
    log_error "Please install missing dependencies and try again"
    exit 1
fi

log_info "All dependencies are installed"

log_info "Setting up environment files..."

if [ ! -f .env.dev ]; then
    if [ -f .env.example ]; then
        cp .env.example .env.dev
        log_info "Created .env.dev from .env.example"
    else
        log_error ".env.example not found"
        exit 1
    fi
else
    log_warn ".env.dev already exists, skipping"
fi

log_info "Setting up Python virtual environment..."

if [ ! -d "backend/venv" ]; then
    python3 -m venv backend/venv
    log_info "Created virtual environment"
fi

source backend/venv/bin/activate
pip install --upgrade pip
pip install -r backend/requirements.txt
log_info "Installed Python dependencies"

log_info "Installing frontend dependencies..."

cd frontend-inspector
npm ci
cd ..

cd frontend-contractor
npm ci
cd ..

if [ -d "e2e" ]; then
    cd e2e
    npm ci
    npx playwright install
    cd ..
    log_info "Installed E2E test dependencies"
fi

log_info "Starting Docker services..."

docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d

log_info "Waiting for database to be ready..."
sleep 10

for i in {1..30}; do
    if docker compose exec -T postgres pg_isready -U avto_def > /dev/null 2>&1; then
        log_info "Database is ready"
        break
    fi
    log_info "Waiting for database... ($i/30)"
    sleep 2
done

log_info "Running database migrations..."
docker compose exec -T backend python manage.py migrate --noinput

log_info "Seeding reference data..."
docker compose exec -T backend python manage.py seed_reference_data

log_info "Creating superuser..."
docker compose exec -T backend python manage.py shell -c "
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin')
    print('Superuser created: admin / admin')
else:
    print('Superuser already exists')
"

log_info ""
log_info "=========================================="
log_info "Development environment is ready!"
log_info "=========================================="
log_info ""
log_info "Services:"
log_info "  Backend API:          http://localhost:8000"
log_info "  Frontend Inspector:   http://localhost:3000"
log_info "  Frontend Contractor:  http://localhost:3001"
log_info "  Django Admin:         http://localhost:8000/admin"
log_info "  API Documentation:    http://localhost:8000/api/docs"
log_info "  MinIO Console:        http://localhost:9001"
log_info "  RabbitMQ Management:  http://localhost:15672"
log_info ""
log_info "Default admin credentials: admin / admin"
log_info ""
log_info "Useful commands:"
log_info "  make dev      - Start development environment"
log_info "  make logs     - View service logs"
log_info "  make shell    - Open backend shell"
log_info "  make test     - Run tests"
log_info "  make mock     - Generate mock data"
log_info ""
