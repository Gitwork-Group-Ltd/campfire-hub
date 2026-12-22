-- Admin features: legal documents, API keys, invitations, and the data
-- retention (erasure) function.
--
-- These are workspace-level, not per-client (except invitations, which can be
-- scoped to an account). They follow the same "no policy means no access" and
-- "no delete, change a status" rules as everything else.

-- ---------------------------------------------------------------------------
-- Legal documents: Terms, Privacy, Cookies, DPA, … Edited and published by
-- admins; the published version is readable by anyone (the public legal pages).
-- Drafts are visible only to admins, so Alex can work on one before it goes live.
-- ---------------------------------------------------------------------------
create table public.legal_documents (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(trim(slug)) > 0),
  title text not null check (length(trim(title)) > 0),
  body text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  version integer not null default 1 check (version >= 1),
  effective_date date,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- API keys. Store only a hash and a short prefix; the full key is shown once,
-- at creation, and never again. Revoke by status, never delete.
-- ---------------------------------------------------------------------------
create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  prefix text not null,
  token_hash text not null,
  status text not null default 'active' check (status in ('active', 'revoked')),
  created_by uuid references public.profiles (id) on delete set null,
  last_used_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Invitations. Invite-only sign-up: an admin invites a work email with a role,
-- optionally scoped to one client account. The email send is wired separately;
-- this is the record. Revoke by status, never delete.
-- ---------------------------------------------------------------------------
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null check (position('@' in email) > 1),
  role_id text not null references public.roles (id),
  account_id uuid references public.accounts (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  token text not null default encode(extensions.gen_random_bytes(16), 'hex'),
  invited_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);
create index invitations_account_idx on public.invitations (account_id);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.legal_documents enable row level security;
alter table public.api_keys enable row level security;
alter table public.invitations enable row level security;

-- Legal: anyone reads published; admins read everything and write.
create policy "anyone reads published legal" on public.legal_documents
  for select to anon, authenticated
  using (status = 'published');
create policy "admins read all legal" on public.legal_documents
  for select to authenticated
  using (private.has_permission('accounts.manage'));
create policy "admins add legal" on public.legal_documents
  for insert to authenticated
  with check (private.has_permission('accounts.manage'));
create policy "admins edit legal" on public.legal_documents
  for update to authenticated
  using (private.has_permission('accounts.manage'))
  with check (private.has_permission('accounts.manage'));

-- API keys: anyone with the api.keys permission manages them.
create policy "see api keys" on public.api_keys
  for select to authenticated
  using (private.has_permission('api.keys'));
create policy "create api keys" on public.api_keys
  for insert to authenticated
  with check (private.has_permission('api.keys'));
create policy "update api keys" on public.api_keys
  for update to authenticated
  using (private.has_permission('api.keys'))
  with check (private.has_permission('api.keys'));

-- Invitations are a staff admin feature. Require active staff as well as
-- users.invite, so a client admin (who holds users.invite for their own account)
-- never sees or creates platform invitations. Account scope still applies.
create policy "see invitations in scope" on public.invitations
  for select to authenticated
  using (
    private.is_active_staff()
    and private.has_permission('users.invite')
    and (account_id is null or private.can_access_account(account_id))
  );
create policy "create invitations in scope" on public.invitations
  for insert to authenticated
  with check (
    private.is_active_staff()
    and private.has_permission('users.invite')
    and (account_id is null or private.can_access_account(account_id))
  );
create policy "update invitations in scope" on public.invitations
  for update to authenticated
  using (
    private.is_active_staff()
    and private.has_permission('users.invite')
    and (account_id is null or private.can_access_account(account_id))
  )
  with check (
    private.is_active_staff()
    and private.has_permission('users.invite')
    and (account_id is null or private.can_access_account(account_id))
  );

-- ---------------------------------------------------------------------------
-- Data retention / erasure. Archived rows are kept for a window (30 days by
-- default) so access ends at once but a mistake can be undone, then hard-deleted.
-- Deleting an account cascades to all its data. Runs as a scheduled job under
-- the service role, never from the app — see HANDOVER.md.
-- ---------------------------------------------------------------------------
create function public.purge_archived(p_older_than interval default interval '30 days')
returns table (accounts_deleted integer, profiles_deleted integer)
language plpgsql security definer set search_path = '' as $$
declare
  v_cutoff timestamptz := now() - p_older_than;
  v_accounts integer;
  v_profiles integer;
begin
  with gone as (
    delete from public.accounts where archived_at is not null and archived_at < v_cutoff returning 1
  )
  select count(*)::int into v_accounts from gone;

  with gone as (
    delete from public.profiles where archived_at is not null and archived_at < v_cutoff returning 1
  )
  select count(*)::int into v_profiles from gone;

  return query select v_accounts, v_profiles;
end;
$$;

-- Only a scheduled job (service role) may purge. Never the app, never a client.
revoke execute on function public.purge_archived(interval) from public, anon, authenticated;
grant execute on function public.purge_archived(interval) to service_role;
