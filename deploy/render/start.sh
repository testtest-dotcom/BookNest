#!/bin/sh
set -eu
: "${DATABASE_URL:?DATABASE_URL required}"
: "${SECRET_KEY:?SECRET_KEY required}"
export CORS_ORIGINS="${CORS_ORIGINS:-${RENDER_EXTERNAL_URL:-http://localhost:10000}}"
# Render supplies postgres:// or postgresql://; SQLAlchemy uses psycopg 3.
case "$DATABASE_URL" in
 postgres://*) DATABASE_URL="postgresql+psycopg://${DATABASE_URL#postgres://}" ;;
 postgresql://*) DATABASE_URL="postgresql+psycopg://${DATABASE_URL#postgresql://}" ;;
esac
export DATABASE_URL
python -c 'from app.core.security import secret; secret()'
alembic upgrade head
python -m app.seed_demo
uvicorn app.main:app --host 127.0.0.1 --port 8000 &
api_pid=$!
nginx -g 'daemon off;' &
web_pid=$!
trap 'kill "$api_pid" "$web_pid" 2>/dev/null || true' INT TERM EXIT
while kill -0 "$api_pid" 2>/dev/null && kill -0 "$web_pid" 2>/dev/null; do sleep 2; done
exit 1
