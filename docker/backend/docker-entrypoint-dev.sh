#!/bin/sh
set -eu

# MEDIA_ROOT по умолчанию совпадает с config (BASE_DIR / "media" → /app/media при WORKDIR /app).
MEDIA_ROOT="${DJANGO_MEDIA_ROOT:-/app/media}"

mkdir -p "$MEDIA_ROOT/defects/media" "$MEDIA_ROOT/defects/thumbnails"

# На bind-mount с Windows/WSL chmod может игнорироваться; на Linux помогает при «тяжёлых» правах с х host.
chmod -R ug+rwx "$MEDIA_ROOT" 2>/dev/null || true
chmod -R 777 "$MEDIA_ROOT" 2>/dev/null || true

exec "$@"
