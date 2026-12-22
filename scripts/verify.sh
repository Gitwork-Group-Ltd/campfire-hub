#!/usr/bin/env bash
#
# One command that checks the whole app. Run it before you push; CI runs the
# same thing on every pull request (.github/workflows/verify.yml).
#
# Steps, in order of how long they take:
#   1. Typecheck
#   2. Lint
#   3. Unit tests (route registry, the permission check, helpers)
#   4. Build
#   5. Database tests (client isolation and permissions) against local Supabase
#
# Database tests need the local stack. If it is not running, step 5 is skipped
# with a notice, unless VERIFY_REQUIRE_DB=true (CI sets this), when it fails.
set -euo pipefail
cd "$(dirname "$0")/.."

step() { printf '\n\033[1m==> %s\033[0m\n' "$1"; }

step "Typecheck"
npx tsc --noEmit

step "Lint"
npm run lint

step "Unit tests"
npx vitest run

step "Build"
npm run build

step "Database bundle in sync"
# The importable bundle in db/ is generated from supabase/. Regenerate and fail
# if it drifts, so schema.sql can never fall behind the migrations.
bash scripts/build-db-bundle.sh >/dev/null
if ! git diff --quiet -- db/schema.sql db/seed.sql; then
  echo "db/ is out of date. Run scripts/build-db-bundle.sh and commit the result." >&2
  git --no-pager diff --stat -- db/schema.sql db/seed.sql >&2
  exit 1
fi

step "Database tests"
DB_URL="${DATABASE_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"
if DB="$DB_URL" node -e "const {Client}=require('pg');const c=new Client({connectionString:process.env.DB});c.connect().then(()=>c.end()).then(()=>process.exit(0)).catch(()=>process.exit(1))"; then
  npx vitest run --config vitest.db.config.mts
else
  if [ "${VERIFY_REQUIRE_DB:-false}" = "true" ]; then
    echo "Local Supabase database is not reachable, and VERIFY_REQUIRE_DB=true. Failing."
    exit 1
  fi
  echo "Local Supabase database not running: skipping database tests."
  echo "Run 'npx supabase start' then 'npm run test:db' to include them."
fi

printf '\n\033[1mAll checks passed.\033[0m\n'
