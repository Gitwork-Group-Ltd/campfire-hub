-- Feature domains: the client-facing product data, account-scoped.
--
-- These are the tables behind the account home — brands, delivery, campaigns,
-- the content calendar, reports, approvals, invoices, scope and the client's
-- own contacts — plus an append-only audit log (plan phase 1).
--
-- Every table here follows the pattern set in the foundations migration:
--   * account_id on every row; a client only ever sees their own accounts.
--   * RLS select = the product's view permission AND can_access_account().
--   * writes need a staff edit permission; no delete policy (archive instead).
--   * normalised columns (real dates, integer pence, status enums). The app
--     maps a status to its label and tone; presentation never lives in the row.
--
-- Statuses are text with a check constraint, not a Postgres enum, so adding a
-- value later is a one-line migration, not an ALTER TYPE dance.

-- ---------------------------------------------------------------------------
-- Brands: a client account's brands. Everything else references one.
-- ---------------------------------------------------------------------------
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  slug text not null check (length(trim(slug)) > 0),
  name text not null check (length(trim(name)) > 0),
  lead text,
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  unique (account_id, slug)
);
create index brands_account_idx on public.brands (account_id);

-- ---------------------------------------------------------------------------
-- Deliverables: the work in flight.
-- ---------------------------------------------------------------------------
create table public.deliverables (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  brand_id uuid references public.brands (id) on delete set null,
  title text not null check (length(trim(title)) > 0),
  owner text,
  channel text,
  stage text,
  due_date date,
  status text not null default 'on_track'
    check (status in ('on_track', 'in_review', 'due_soon', 'blocked', 'delivered')),
  created_at timestamptz not null default now(),
  archived_at timestamptz
);
create index deliverables_account_idx on public.deliverables (account_id);

-- ---------------------------------------------------------------------------
-- Campaigns.
-- ---------------------------------------------------------------------------
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  brand_id uuid references public.brands (id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  window_label text,
  status text not null default 'live'
    check (status in ('live', 'in_build', 'complete', 'paused')),
  delivered_count integer not null default 0 check (delivered_count >= 0),
  total_count integer not null default 0 check (total_count >= 0),
  created_at timestamptz not null default now(),
  archived_at timestamptz
);
create index campaigns_account_idx on public.campaigns (account_id);

-- ---------------------------------------------------------------------------
-- Content calendar posts.
-- ---------------------------------------------------------------------------
create table public.content_posts (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  brand_id uuid references public.brands (id) on delete set null,
  scheduled_at timestamptz not null,
  platform text,
  caption text,
  status text not null default 'draft'
    check (status in ('published', 'scheduled', 'needs_approval', 'approved', 'draft')),
  created_at timestamptz not null default now()
);
create index content_posts_account_idx on public.content_posts (account_id);

-- ---------------------------------------------------------------------------
-- Reports: stored performance summaries. Live figures come from CreatorLab
-- server-side; these are the published monthly rollups. brand_id null = all.
-- ---------------------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  brand_id uuid references public.brands (id) on delete set null,
  period_label text not null,
  reach bigint,
  engagement bigint,
  delta_pct numeric,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'published')),
  created_at timestamptz not null default now()
);
create index reports_account_idx on public.reports (account_id);

-- ---------------------------------------------------------------------------
-- Approvals: an item, who it waits on, and the decision once made.
-- ---------------------------------------------------------------------------
create table public.approvals (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  brand_id uuid references public.brands (id) on delete set null,
  item text not null check (length(trim(item)) > 0),
  kind text,
  submitted_at timestamptz not null default now(),
  waiting_on text,
  status text not null default 'waiting'
    check (status in ('waiting', 'changes_requested', 'approved')),
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index approvals_account_idx on public.approvals (account_id);

-- ---------------------------------------------------------------------------
-- Invoices. Money is integer pence + currency, never a float or a string.
-- ---------------------------------------------------------------------------
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  brand_id uuid references public.brands (id) on delete set null,
  number text not null check (length(trim(number)) > 0),
  period text,
  amount_pence bigint not null check (amount_pence >= 0),
  currency text not null default 'GBP',
  due_date date,
  status text not null default 'draft'
    check (status in ('draft', 'sent', 'paid', 'overdue')),
  created_at timestamptz not null default now(),
  unique (account_id, number)
);
create index invoices_account_idx on public.invoices (account_id);

-- ---------------------------------------------------------------------------
-- Scope: days sold vs delivered, per brand.
-- ---------------------------------------------------------------------------
create table public.scope_lines (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  brand_id uuid references public.brands (id) on delete set null,
  sold numeric not null default 0 check (sold >= 0),
  delivered numeric not null default 0 check (delivered >= 0),
  created_at timestamptz not null default now()
);
create index scope_lines_account_idx on public.scope_lines (account_id);

-- ---------------------------------------------------------------------------
-- Client contacts: the client's own people (approvers, viewers). Kept apart
-- from staff and client *user* accounts on purpose (plan: client people never
-- mix with staff). These are address-book rows, not sign-in accounts.
-- ---------------------------------------------------------------------------
create table public.client_contacts (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts (id) on delete cascade,
  brand_id uuid references public.brands (id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  role text,
  access text not null default 'viewer' check (access in ('approver', 'viewer')),
  last_active_at timestamptz,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);
create index client_contacts_account_idx on public.client_contacts (account_id);

-- ---------------------------------------------------------------------------
-- Audit log: append-only record of changes. Scoped to an account where the
-- change is about one; account_id null for workspace-level events.
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  account_id uuid references public.accounts (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  actor_email text,
  action text not null,
  target text,
  detail jsonb,
  at timestamptz not null default now()
);
create index audit_log_account_idx on public.audit_log (account_id, at desc);

-- Append an audit entry as the signed-in person. security definer so the row
-- is written past RLS, but it always stamps the real caller, never a passed id.
create function public.log_event(p_account uuid, p_action text, p_target text default null, p_detail jsonb default null)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'log_event needs a signed-in caller';
  end if;
  -- You can only log against an account you can see (or a workspace event).
  if p_account is not null and not private.can_access_account(p_account) then
    raise exception 'cannot log against an account out of scope';
  end if;
  insert into public.audit_log (account_id, actor_id, actor_email, action, target, detail)
  select p_account, pr.id, pr.email, p_action, p_target, p_detail
  from public.profiles pr
  where pr.id = (select auth.uid());
end;
$$;

revoke execute on function public.log_event(uuid, text, text, jsonb) from public, anon;
grant execute on function public.log_event(uuid, text, text, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security. No policy means no access.
-- ---------------------------------------------------------------------------
alter table public.brands enable row level security;
alter table public.deliverables enable row level security;
alter table public.campaigns enable row level security;
alter table public.content_posts enable row level security;
alter table public.reports enable row level security;
alter table public.approvals enable row level security;
alter table public.invoices enable row level security;
alter table public.scope_lines enable row level security;
alter table public.client_contacts enable row level security;
alter table public.audit_log enable row level security;

-- Brands, deliverables, campaigns, posts, scope: the Delivery product.
create policy "see brands in scope" on public.brands
  for select to authenticated
  using (private.has_permission('delivery.view') and private.can_access_account(account_id));
create policy "staff edit brands in scope" on public.brands
  for all to authenticated
  using (private.has_permission('delivery.edit') and private.can_access_account(account_id))
  with check (private.has_permission('delivery.edit') and private.can_access_account(account_id));

create policy "see deliverables in scope" on public.deliverables
  for select to authenticated
  using (private.has_permission('delivery.view') and private.can_access_account(account_id));
create policy "staff edit deliverables in scope" on public.deliverables
  for all to authenticated
  using (private.has_permission('delivery.edit') and private.can_access_account(account_id))
  with check (private.has_permission('delivery.edit') and private.can_access_account(account_id));

create policy "see campaigns in scope" on public.campaigns
  for select to authenticated
  using (private.has_permission('delivery.view') and private.can_access_account(account_id));
create policy "staff edit campaigns in scope" on public.campaigns
  for all to authenticated
  using (private.has_permission('delivery.edit') and private.can_access_account(account_id))
  with check (private.has_permission('delivery.edit') and private.can_access_account(account_id));

create policy "see posts in scope" on public.content_posts
  for select to authenticated
  using (private.has_permission('delivery.view') and private.can_access_account(account_id));
create policy "staff edit posts in scope" on public.content_posts
  for all to authenticated
  using (private.has_permission('delivery.edit') and private.can_access_account(account_id))
  with check (private.has_permission('delivery.edit') and private.can_access_account(account_id));

create policy "see scope in scope" on public.scope_lines
  for select to authenticated
  using (private.has_permission('delivery.view') and private.can_access_account(account_id));
create policy "staff edit scope in scope" on public.scope_lines
  for all to authenticated
  using (private.has_permission('delivery.edit') and private.can_access_account(account_id))
  with check (private.has_permission('delivery.edit') and private.can_access_account(account_id));

-- Reports: the Performance product. Staff with delivery.edit publish them.
create policy "see reports in scope" on public.reports
  for select to authenticated
  using (private.has_permission('performance.view') and private.can_access_account(account_id));
create policy "staff edit reports in scope" on public.reports
  for all to authenticated
  using (private.has_permission('delivery.edit') and private.can_access_account(account_id))
  with check (private.has_permission('delivery.edit') and private.can_access_account(account_id));

-- Approvals: viewers see them; deciders change them; staff submit items.
create policy "see approvals in scope" on public.approvals
  for select to authenticated
  using (private.has_permission('approvals.view') and private.can_access_account(account_id));
create policy "staff submit approvals in scope" on public.approvals
  for insert to authenticated
  with check (private.has_permission('delivery.edit') and private.can_access_account(account_id));
create policy "deciders update approvals in scope" on public.approvals
  for update to authenticated
  using (private.has_permission('approvals.decide') and private.can_access_account(account_id))
  with check (private.has_permission('approvals.decide') and private.can_access_account(account_id));

-- Invoices: finance viewers see them; admins manage them.
create policy "see invoices in scope" on public.invoices
  for select to authenticated
  using (private.has_permission('invoices.view') and private.can_access_account(account_id));
create policy "admins manage invoices in scope" on public.invoices
  for all to authenticated
  using (private.has_permission('accounts.manage') and private.can_access_account(account_id))
  with check (private.has_permission('accounts.manage') and private.can_access_account(account_id));

-- Client contacts: approvals viewers see them; inviters manage them.
create policy "see contacts in scope" on public.client_contacts
  for select to authenticated
  using (private.has_permission('approvals.view') and private.can_access_account(account_id));
create policy "inviters manage contacts in scope" on public.client_contacts
  for all to authenticated
  using (private.has_permission('users.invite') and private.can_access_account(account_id))
  with check (private.has_permission('users.invite') and private.can_access_account(account_id));

-- Audit log: staff who manage accounts read it, within their account scope.
-- Workspace-level rows (account_id null) are read by staff with accounts.seeAll.
-- No insert/update/delete policy: only log_event (security definer) writes it.
create policy "staff read audit in scope" on public.audit_log
  for select to authenticated
  using (
    private.has_permission('accounts.manage')
    and (
      (account_id is not null and private.can_access_account(account_id))
      or (account_id is null and private.has_permission('accounts.seeAll'))
    )
  );
