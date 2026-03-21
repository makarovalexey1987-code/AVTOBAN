#!/bin/bash

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1"
}

usage() {
    echo "Usage: $0 <environment>"
    echo ""
    echo "Arguments:"
    echo "  environment    Target environment (staging|production)"
    echo ""
    echo "Examples:"
    echo "  $0 staging"
    echo "  $0 production"
    exit 1
}

if [ -z "$1" ]; then
    log_error "Environment argument is required"
    usage
fi

ENVIRONMENT=$1

if [ "$ENVIRONMENT" != "staging" ] && [ "$ENVIRONMENT" != "production" ]; then
    log_error "Invalid environment: $ENVIRONMENT"
    usage
fi

DEPLOY_DIR="/opt/avto_def"
BACKUP_DIR="/opt/avto_def/backups"
COMPOSE_FILE="docker-compose.yml"

if [ "$ENVIRONMENT" == "staging" ]; then
    COMPOSE_FILE="docker-compose.yml -f docker-compose.staging.yml"
    ENV_FILE=".env.staging"
else
    COMPOSE_FILE="docker-compose.yml -f docker-compose.production.yml"
    ENV_FILE=".env.production"
fi

log_info "Starting deployment to $ENVIRONMENT"

if [ ! -d "$DEPLOY_DIR" ]; then
    log_error "Deploy directory not found: $DEPLOY_DIR"
    exit 1
fi

cd "$DEPLOY_DIR"

if [ ! -f "$ENV_FILE" ]; then
    log_error "Environment file not found: $ENV_FILE"
    exit 1
fi

log_info "Creating database backup..."
mkdir -p "$BACKUP_DIR"
BACKUP_FILE="$BACKUP_DIR/db_backup_$(date '+%Y%m%d_%H%M%S').sql"
docker compose exec -T postgres pg_dump -U avto_def avto_def > "$BACKUP_FILE" 2>/dev/null || log_warn "Backup failed or database not running"

if [ -f "$BACKUP_FILE" ]; then
    gzip "$BACKUP_FILE"
    log_info "Backup created: ${BACKUP_FILE}.gz"
    
    find "$BACKUP_DIR" -name "*.gz" -mtime +7 -delete
    log_info "Old backups cleaned up"
fi

log_info "Pulling latest images..."
docker compose -f $COMPOSE_FILE pull

log_info "Running database migrations..."
docker compose -f $COMPOSE_FILE run --rm backend python manage.py migrate --noinput

log_info "Collecting static files..."
docker compose -f $COMPOSE_FILE run --rm backend python manage.py collectstatic --noinput

log_info "Restarting services..."
docker compose -f $COMPOSE_FILE up -d --remove-orphans

log_info "Cleaning up old images..."
docker image prune -f

log_info "Waiting for services to start..."
sleep 15

log_info "Running health checks..."

HEALTH_CHECK_PASSED=true

API_URL="http://localhost:8000/api/health/"
for i in {1..10}; do
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL" 2>/dev/null || echo "000")
    if [ "$HTTP_CODE" == "200" ]; then
        log_info "Backend API health check passed"
        break
    fi
    if [ $i -eq 10 ]; then
        log_error "Backend API health check failed (HTTP $HTTP_CODE)"
        HEALTH_CHECK_PASSED=false
    fi
    sleep 3
done

INSPECTOR_URL="http://localhost:3000"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$INSPECTOR_URL" 2>/dev/null || echo "000")
if [ "$HTTP_CODE" == "200" ]; then
    log_info "Frontend Inspector health check passed"
else
    log_error "Frontend Inspector health check failed (HTTP $HTTP_CODE)"
    HEALTH_CHECK_PASSED=false
fi

CONTRACTOR_URL="http://localhost:3001"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$CONTRACTOR_URL" 2>/dev/null || echo "000")
if [ "$HTTP_CODE" == "200" ]; then
    log_info "Frontend Contractor health check passed"
else
    log_error "Frontend Contractor health check failed (HTTP $HTTP_CODE)"
    HEALTH_CHECK_PASSED=false
fi

if [ "$HEALTH_CHECK_PASSED" == "false" ]; then
    log_error "Health checks failed!"
    log_info "Rolling back..."
    
    if [ -f "${BACKUP_FILE}.gz" ]; then
        log_info "Restoring database from backup..."
        gunzip -c "${BACKUP_FILE}.gz" | docker compose exec -T postgres psql -U avto_def avto_def
    fi
    
    log_error "Deployment failed. Manual intervention required."
    exit 1
fi

log_info ""
log_info "=========================================="
log_info "Deployment to $ENVIRONMENT completed successfully!"
log_info "=========================================="
log_info ""

docker compose -f $COMPOSE_FILE ps

log_info ""
log_info "Deployment finished at $(date '+%Y-%m-%d %H:%M:%S')"
