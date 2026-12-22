# Importable database

A ready-to-import copy of the Campfire Hub database: schema, row-level security
and demo data. Use it to stand Hub's database up on **any Postgres**, or to look
at the whole schema in one file.

Everything here is **generated** from the source of truth in `supabase/`. Never
edit `schema.sql` or `seed.sql` by hand. Change a migration or the seed, then run:

```bash
./scripts/build-db-bundle.sh
```

## Files

| File | What it is |
| --- | --- |
| `schema.sql` | Every migration in `supabase/migrations`, concatenated in order. The full schema: tables, functions, RLS policies. |
| `seed.sql` | Demo data (made up). Two client accounts so isolation is visible. |
| `supabase-compat.sql` | Roles + a minimal `auth` schema + grants, so the schema runs on a plain Postgres. Not needed on Supabase. |
| `import.sh` | One command to apply all three to a plain Postgres. |

## Import into a plain Postgres (not Supabase)

Point `DATABASE_URL` at a fresh, empty database and run:

```bash
DATABASE_URL="postgresql://postgres@127.0.0.1:5432/campfire" ./db/import.sh
```

That applies `supabase-compat.sql`, then `schema.sql`, then `seed.sql`.

Your app (or test harness) must set the request's JWT claims per request, the
way Supabase does, so `auth.uid()` returns the signed-in user. In SQL that is:

```sql
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"<user-uuid>","role":"authenticated"}', true);
```

Without that, RLS sees no user and returns nothing — which is the safe default.

## Import into Supabase

Don't use `import.sh` or `supabase-compat.sql` on Supabase; it already has the
roles and the `auth` schema. Use the migrations directly:

```bash
supabase db reset        # local stack: applies migrations + seed
```

or apply `supabase/migrations/*.sql` in order to a remote project (the Supabase
MCP `apply_migration`, the dashboard SQL editor, or `supabase db push`).

## What's inside

See `docs/data-model.md` for the tables, columns, status values and the account
scope every row carries. The one rule that holds everywhere: every client-facing
row has an `account_id`, and RLS means a client only ever sees their own.
