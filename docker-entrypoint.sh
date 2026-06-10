#!/bin/sh
set -e

# Apply any pending Prisma migrations to the SQLite database before starting.
# DATABASE_URL should point at a path inside the mounted /app/data volume so
# the database survives container restarts.
npx prisma migrate deploy

exec "$@"
