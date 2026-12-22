#!/usr/bin/env bash
# Import the Campfire Hub database into a PLAIN Postgres (not Supabase).
#
#   DATABASE_URL="postgresql://user@host:5432/dbname" ./db/import.sh
#
# Applies: supabase-compat.sql (roles + auth shim), schema.sql (every migration),
# then seed.sql (demo data). Safe to run against a fresh, empty database.
#
# On Supabase, do NOT use this — run `supabase db reset` (or apply the files in
# supabase/migrations) instead; Supabase already has the roles and auth schema.
set -euo pipefail
cd "$(dirname "$0")"

: "${DATABASE_URL:?Set DATABASE_URL to the target Postgres, e.g. postgresql://postgres@127.0.0.1:5432/campfire}"

echo "1/3  Supabase-compatibility shim…"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f supabase-compat.sql

echo "2/3  Schema (all migrations)…"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f schema.sql

echo "3/3  Seed (demo data)…"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f seed.sql

echo "Done. Campfire Hub schema + demo data imported."
