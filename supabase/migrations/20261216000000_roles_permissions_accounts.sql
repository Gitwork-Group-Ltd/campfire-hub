-- Foundations: roles, permissions, accounts, people and account membership.
--
-- The database is the source of truth for who can do what. Row-level security
-- uses the same functions the app calls (public.my_access), so the website,
-- the API and any future MCP server all get one answer.
--
-- Rules this migration enforces:
--   * Blocked unless allowed: every table has RLS on, and nothing is readable
--     without a policy that names a permission or the account scope.
--   * A client user can only ever see rows for accounts they belong to.
--   * Staff-only permissions (such as accounts.seeAll) can never take effect
--     for a client person, even if someone grants them by mistake.
--   * People are archived, not deleted. Archiving ends access at once.

create schema if not exists private;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Reference data: permissions and roles
-- ---------------------------------------------------------------------------

create table public.permissions (
  id text primary key,
  staff_only boolean not null default false,
  description text not null
);

create table public.roles (
  id text primary key,
  label text not null,
  kind text not null check (kind in ('staff', 'client')),
  -- Higher rank manages lower rank. Used later for "you can only manage people below you".
  rank integer not null
);

create table public.role_permissions (
  role_id text not null references public.roles (id) on delete cascade,
  permission_id text not null references public.permissions (id) on delete cascade,
  primary key (role_id, permission_id)
);

-- A client role can never hold a staff-only permission.
create function private.check_role_permission() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (
    select 1
    from public.roles r, public.permissions p
    where r.id = new.role_id and p.id = new.permission_id
      and r.kind = 'client' and p.staff_only
  ) then
    raise exception 'client role % cannot hold staff-only permission %', new.role_id, new.permission_id;
  end if;
  return new;
end;
$$;

create trigger role_permissions_check
before insert or update on public.role_permissions
for each row execute function private.check_role_permission();

-- The permission list. Keep in step with src/lib/auth/permissions.ts:
-- a database test fails if the two differ.
insert into public.permissions (id, staff_only, description) values
  ('accounts.view',       false, 'See the accounts you have access to'),
  ('accounts.manage',     true,  'Create, edit and archive accounts and their members'),
  ('accounts.seeAll',     true,  'See every account, not only assigned ones'),
  ('approvals.view',      false, 'See approvals'),
  ('approvals.decide',    false, 'Approve or request changes'),
  ('delivery.view',       false, 'See delivery plans and updates'),
  ('delivery.edit',       true,  'Edit delivery plans and post updates'),
  ('performance.view',    false, 'See performance figures'),
  ('invoices.view',       false, 'See invoices and spend'),
  ('tools.view',          false, 'See the tools repository'),
  ('tools.manage',        true,  'Add and edit tools'),
  ('integrations.manage', true,  'Connect and disconnect services'),
  ('api.keys',            true,  'Create and revoke API keys'),
  ('demo.view',           true,  'Switch to the demo account'),
  ('demo.manage',         true,  'Reset and edit the demo account'),
  ('users.invite',        false, 'Invite and archive people'),
  ('roles.manage',        true,  'Change roles and permissions');

-- Starting roles from the plan. Alex may rename or merge these.
insert into public.roles (id, label, kind, rank) values
  ('owner',           'Owner',           'staff',  100),
  ('admin',           'Admin',           'staff',   80),
  ('account_manager', 'Account manager', 'staff',   60),
  ('team_member',     'Team member',     'staff',   40),
  ('client_admin',    'Client admin',    'client',  30),
  ('client_user',     'Client user',     'client',  20),
  ('client_finance',  'Client finance',  'client',  20);

-- Owner gets every permission in code (private.my_permissions), so it needs no rows here.
insert into public.role_permissions (role_id, permission_id)
select 'admin', id from public.permissions where id <> 'roles.manage';

insert into public.role_permissions (role_id, permission_id) values
  ('account_manager', 'accounts.view'),
  ('account_manager', 'approvals.view'),
  ('account_manager', 'approvals.decide'),
  ('account_manager', 'delivery.view'),
  ('account_manager', 'delivery.edit'),
  ('account_manager', 'performance.view'),
  ('account_manager', 'tools.view'),
  ('account_manager', 'demo.view'),

  ('team_member', 'accounts.view'),
  ('team_member', 'approvals.view'),
  ('team_member', 'delivery.view'),
  ('team_member', 'performance.view'),
  ('team_member', 'tools.view'),

  ('client_admin', 'accounts.view'),
  ('client_admin', 'approvals.view'),
  ('client_admin', 'approvals.decide'),
  ('client_admin', 'delivery.view'),
  ('client_admin', 'performance.view'),
  ('client_admin', 'tools.view'),
  ('client_admin', 'users.invite'),

  ('client_user', 'accounts.view'),
  ('client_user', 'approvals.view'),
  ('client_user', 'delivery.view'),
  ('client_user', 'performance.view'),
  ('client_user', 'tools.view'),

  ('client_finance', 'accounts.view'),
  ('client_finance', 'approvals.view'),
  ('client_finance', 'delivery.view'),
  ('client_finance', 'performance.view'),
  ('client_finance', 'tools.view'),
  ('client_finance', 'invoices.view');

-- ---------------------------------------------------------------------------
-- Accounts, people and membership
-- ---------------------------------------------------------------------------

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role_id text not null references public.roles (id),
  -- Exceptions on top of the role: access = role + grants - revokes.
  permission_grants text[] not null default '{}',
  permission_revokes text[] not null default '{}',
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create index profiles_role_id_idx on public.profiles (role_id);

-- Grants and revokes must name real permissions; a client can never be granted
-- a staff-only one; and nobody moves between staff and client.
create function private.check_profile() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_kind text;
  v_unknown text;
begin
  select kind into v_kind from public.roles where id = new.role_id;

  select x into v_unknown
  from unnest(new.permission_grants || new.permission_revokes) as x
  where not exists (select 1 from public.permissions p where p.id = x)
  limit 1;
  if v_unknown is not null then
    raise exception 'unknown permission %', v_unknown;
  end if;

  if v_kind = 'client' and exists (
    select 1 from public.permissions p
    where p.staff_only and p.id = any (new.permission_grants)
  ) then
    raise exception 'a client person cannot be granted a staff-only permission';
  end if;

  if tg_op = 'UPDATE' and new.role_id is distinct from old.role_id then
    if v_kind is distinct from (select kind from public.roles where id = old.role_id) then
      raise exception 'a person cannot move between staff and client roles';
    end if;
  end if;

  return new;
end;
$$;

create trigger profiles_check
before insert or update on public.profiles
for each row execute function private.check_profile();

create table public.account_members (
  account_id uuid not null references public.accounts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (account_id, user_id)
);

create index account_members_user_id_idx on public.account_members (user_id);

-- ---------------------------------------------------------------------------
-- Access functions. security definer so they can read the tables they guard;
-- private schema so the API cannot call them directly.
-- ---------------------------------------------------------------------------

-- The signed-in person's effective permissions. Empty if they have no profile
-- or are archived. Owner has everything and cannot be restricted.
create function private.my_permissions() returns setof text
language sql stable security definer set search_path = '' as $$
  select p.id
  from public.profiles pr
  join public.roles r on r.id = pr.role_id
  cross join public.permissions p
  where pr.id = (select auth.uid())
    and pr.archived_at is null
    and (r.kind = 'staff' or not p.staff_only)
    and (
      r.id = 'owner'
      or (
        (
          p.id = any (pr.permission_grants)
          or exists (
            select 1 from public.role_permissions rp
            where rp.role_id = r.id and rp.permission_id = p.id
          )
        )
        and not (p.id = any (pr.permission_revokes))
      )
    );
$$;

create function private.has_permission(p_permission text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.my_permissions() x where x = p_permission);
$$;

create function private.is_active_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles pr
    join public.roles r on r.id = pr.role_id
    where pr.id = (select auth.uid()) and pr.archived_at is null and r.kind = 'staff'
  );
$$;

-- Can the signed-in person see this account? Staff with accounts.seeAll see
-- every account; everyone else sees only accounts they are a member of.
-- Clients never see archived accounts.
create function private.can_access_account(p_account uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.accounts a
    where a.id = p_account
      and (a.archived_at is null or private.is_active_staff())
      and (
        private.has_permission('accounts.seeAll')
        or exists (
          select 1
          from public.account_members m
          join public.profiles pr on pr.id = m.user_id
          where m.account_id = a.id
            and m.user_id = (select auth.uid())
            and pr.archived_at is null
        )
      )
  );
$$;

-- Can the signed-in person see this person's profile? Yourself; staff see all
-- staff; staff with accounts.seeAll see everyone; otherwise only people who
-- share an account with you.
create function private.can_see_profile(p_user uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles me
    where me.id = (select auth.uid()) and me.archived_at is null
  )
  and (
    p_user = (select auth.uid())
    or private.has_permission('accounts.seeAll')
    or (
      private.is_active_staff()
      and exists (
        select 1 from public.profiles t join public.roles r on r.id = t.role_id
        where t.id = p_user and r.kind = 'staff'
      )
    )
    or exists (
      select 1
      from public.account_members mine
      join public.account_members theirs on theirs.account_id = mine.account_id
      where mine.user_id = (select auth.uid())
        and theirs.user_id = p_user
        and private.can_access_account(mine.account_id)
    )
  );
$$;

grant execute on function private.my_permissions() to authenticated;
grant execute on function private.has_permission(text) to authenticated;
grant execute on function private.is_active_staff() to authenticated;
grant execute on function private.can_access_account(uuid) to authenticated;
grant execute on function private.can_see_profile(uuid) to authenticated;

-- What the app reads once per request: who you are and what you may do.
-- Returns null if you have no active profile.
create function public.my_access() returns jsonb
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
    )
  )
  from public.profiles pr
  join public.roles r on r.id = pr.role_id
  where pr.id = (select auth.uid()) and pr.archived_at is null;
$$;

revoke execute on function public.my_access() from public, anon;
grant execute on function public.my_access() to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security. No policy means no access.
-- ---------------------------------------------------------------------------

alter table public.permissions enable row level security;
alter table public.roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.accounts enable row level security;
alter table public.profiles enable row level security;
alter table public.account_members enable row level security;

-- Reference data: readable by anyone signed in, changed only by migrations.
create policy "signed-in people can read permissions" on public.permissions
  for select to authenticated using (true);
create policy "signed-in people can read roles" on public.roles
  for select to authenticated using (true);
create policy "signed-in people can read role permissions" on public.role_permissions
  for select to authenticated using (true);

-- Accounts
create policy "see accounts in scope" on public.accounts
  for select to authenticated
  using (private.has_permission('accounts.view') and private.can_access_account(id));
create policy "staff with accounts.manage create accounts" on public.accounts
  for insert to authenticated
  with check (private.has_permission('accounts.manage'));
create policy "staff with accounts.manage edit accounts in scope" on public.accounts
  for update to authenticated
  using (private.has_permission('accounts.manage') and private.can_access_account(id))
  with check (private.has_permission('accounts.manage'));
-- No delete policy: accounts are archived, not deleted.

-- Account members
create policy "see members of accounts in scope" on public.account_members
  for select to authenticated
  using (private.has_permission('accounts.view') and private.can_access_account(account_id));
create policy "staff with accounts.manage add members" on public.account_members
  for insert to authenticated
  with check (private.has_permission('accounts.manage') and private.can_access_account(account_id));
create policy "staff with accounts.manage remove members" on public.account_members
  for delete to authenticated
  using (private.has_permission('accounts.manage') and private.can_access_account(account_id));

-- Profiles: read only from the browser. Invitations, role changes and
-- archiving go through the server with checks of their own (not built yet).
create policy "see profiles in scope" on public.profiles
  for select to authenticated
  using (private.can_see_profile(id));
