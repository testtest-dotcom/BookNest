#!/bin/sh
# Restore into a NEW temporary test database, never into production.
set -eu
file="${1:?Provide dump path}"
test -s "$file"
name="booknest_restore_$(date +%s)_$$"
docker compose exec -T db sh -c 'createdb -U "$POSTGRES_USER" "$1"' sh "$name"
trap 'docker compose exec -T db sh -c '\''dropdb -U "$POSTGRES_USER" "$1"'\'' sh "$name"' EXIT
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$1" --no-owner --exit-on-error' sh "$name" < "$file"
docker compose exec -T db sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$1" -c "SELECT count(*) AS books FROM books; SELECT count(*) AS users FROM users; SELECT version_num FROM alembic_version;"' sh "$name"
