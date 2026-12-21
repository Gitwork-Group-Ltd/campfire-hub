-- ---------------------------------------------------------------------------
-- Client configuration: the "almost white-label" settings an admin edits per
-- client, moved out of code and into the database so Campfire can onboard a
-- client, turn features on or off, rename a menu item and set an accent from
-- the product. Enforcement is unchanged: this config can only NARROW or
-- RELABEL. Access is still granted only by permissions and row-level security.
--
-- One row per client account. Campfire's own staff view is not a row here; it
-- is the built-in internal config (every feature) in src/lib/clients/config.ts.
-- ---------------------------------------------------------------------------

create table public.client_configs (
  account_id uuid primary key references public.accounts (id) on delete cascade,
  display_name text not null check (length(trim(display_name)) > 0),
  workspace_label text not null check (length(trim(workspace_label)) > 0),
  kind text not null default 'client' check (kind in ('internal', 'client')),
  -- Enabled product features (FeatureKey values from features.ts). Validated in
  -- the server action against the catalogue; kept as text[] so the catalogue can
  -- grow in code without a migration.
  features text[] not null default '{}',
  -- Per-feature label overrides: { "<featureKey>": "<label>" }. Words only.
  nav_labels jsonb not null default '{}'::jsonb,
  -- Optional accent, applied as the --cf-orange lead hook. A single hex string.
  accent text check (accent is null or accent ~* '^#[0-9a-f]{6}$'),
  updated_at timestamptz not null default now()
);

-- Which account members are the assigned account manager (the lead) for a
-- client. A client can have more than one, but the UI assigns one at a time.
alter table public.account_members
  add column is_lead boolean not null default false;

-- Assigning the account manager edits the is_lead flag, so accounts.manage needs
-- to update members in scope (the original migration allowed only insert/delete).
create policy "staff with accounts.manage update members" on public.account_members
  for update to authenticated
  using (private.has_permission('accounts.manage') and private.can_access_account(account_id))
  with check (private.has_permission('accounts.manage') and private.can_access_account(account_id));

-- ---------------------------------------------------------------------------
-- Row-level security. Same rules as accounts: read if the account is in scope,
-- write only with accounts.manage. No delete: config dies with its account.
-- ---------------------------------------------------------------------------

alter table public.client_configs enable row level security;

create policy "see client config for accounts in scope" on public.client_configs
  for select to authenticated
  using (private.has_permission('accounts.view') and private.can_access_account(account_id));

create policy "accounts.manage creates client config" on public.client_configs
  for insert to authenticated
  with check (private.has_permission('accounts.manage') and private.can_access_account(account_id));

create policy "accounts.manage edits client config" on public.client_configs
  for update to authenticated
  using (private.has_permission('accounts.manage') and private.can_access_account(account_id))
  with check (private.has_permission('accounts.manage'));

-- ---------------------------------------------------------------------------
-- Expose the viewer's own client config through my_access, so the one
-- authorize() decision can read it without a second round trip. Staff get null
-- (they use the built-in internal config). A client gets the config of an
-- account they can see that has one.
-- ---------------------------------------------------------------------------

create or replace function public.my_access() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'user_id', pr.id,
    'email', pr.email,
    'full_name', pr.full_name,
    'role', r.id,
    'kind', r.kind,
    'permissions', coalesce(
      (select jsonb_agg(x order by x) from private.my_permissions() x), '[]'::jsonb
    ),
    'see_all_accounts', private.has_permission('accounts.seeAll'),
    'account_ids', coalesce(
      (
        select jsonb_agg(m.account_id order by m.account_id)
        from public.account_members m
        join public.accounts a on a.id = m.account_id
        where m.user_id = pr.id and (a.archived_at is null or r.kind = 'staff')
      ),
      '[]'::jsonb
    ),
    'client_config', (
      case when r.kind = 'client' then (
        select jsonb_build_object(
          'account_id', c.account_id,
          'display_name', c.display_name,
          'workspace_label', c.workspace_label,
          'kind', c.kind,
          'features', to_jsonb(c.features),
          'nav_labels', c.nav_labels,
          'accent', c.accent
        )
        from public.client_configs c
        join public.account_members m on m.account_id = c.account_id
        join public.accounts a on a.id = c.account_id
        where m.user_id = pr.id and a.archived_at is null
        order by c.account_id
        limit 1
      ) else null end
    )
  )
  from public.profiles pr
  join public.roles r on r.id = pr.role_id
  where pr.id = (select auth.uid()) and pr.archived_at is null;
$$;

revoke execute on function public.my_access() from public, anon;
grant execute on function public.my_access() to authenticated;
