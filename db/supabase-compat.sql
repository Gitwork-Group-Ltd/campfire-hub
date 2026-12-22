-- Supabase-compatibility shim for importing the schema into a PLAIN Postgres
-- (one that is not Supabase). It creates the few objects the migrations lean on:
-- the anon / authenticated / service_role roles, a minimal auth schema with an
-- auth.uid() that reads the request's JWT claims, pgcrypto, and the default
-- public-schema grants Supabase ships (RLS narrows these; without them Postgres
-- raises "permission denied" before any policy runs).
--
-- You do NOT need this on Supabase itself — Supabase already provides all of it.
-- Run it once, before db/schema.sql, only on a non-Supabase Postgres.

-- Roles are cluster-wide, so create them only if this cluster lacks them.
do $$ begin
  if not exists (select from pg_roles where rolname = 'anon') then
    create role anon nologin noinherit;
  end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin noinherit;
  end if;
  if not exists (select from pg_roles where rolname = 'service_role') then
    create role service_role nologin noinherit bypassrls;
  end if;
end $$;
grant anon, authenticated, service_role to current_user;

create schema if not exists auth;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists auth.users (
  instance_id uuid, id uuid primary key, aud text, role text, email text,
  email_confirmed_at timestamptz, encrypted_password text,
  raw_app_meta_data jsonb, raw_user_meta_data jsonb,
  created_at timestamptz, updated_at timestamptz,
  confirmation_token text, recovery_token text,
  email_change_token_new text, email_change text
);
create table if not exists auth.identities (
  id uuid primary key, user_id uuid references auth.users(id) on delete cascade,
  provider_id text, provider text, identity_data jsonb,
  last_sign_in_at timestamptz, created_at timestamptz, updated_at timestamptz
);

-- The signed-in user id, read from the request's JWT claims. Supabase sets
-- request.jwt.claims per request; your app or test harness must do the same.
create or replace function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
$$;

grant usage on schema auth, extensions to authenticated, anon, service_role;
grant execute on function auth.uid() to authenticated, anon, service_role;

grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
