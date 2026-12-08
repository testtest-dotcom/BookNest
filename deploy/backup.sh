#!/bin/sh
# Run from repository root against the Compose environment.
set -eu
umask 077
mkdir -p backups
file="backups/booknest-$(date -u +%Y%m%dT%H%M%SZ).dump"
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$file"
test -s "$file"
printf '%s\n' "$file"
