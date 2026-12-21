-- ---------------------------------------------------------------------------
-- Client integrations: which MCP servers / connectors are wired to each client,
-- managed by Campfire admins from the Integrations area. One row per
-- (account, integration). The catalogue of what exists lives in code
-- (src/lib/integrations/catalogue.ts); this table only holds connection state.
--
-- No credentials here. A real connection's secrets are held server-side by the
-- MCP layer, never in this table or the browser. This is admin-only internal
-- plumbing, so both read and write require accounts.manage (clients never see
-- it, and the /integrations route is gated to the same permission).
-- ---------------------------------------------------------------------------

create table public.client_integrations (
  account_id uuid not null references public.accounts (id) on delete cascade,
  -- IntegrationKey from the catalogue. Validated in the server action; kept as
  -- text so the catalogue can grow in code without a migration.
  integration_key text not null,
  status text not null default 'disconnected' check (status in ('connected', 'error', 'disconnected')),
  last_synced_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (account_id, integration_key)
);

-- ---------------------------------------------------------------------------
-- Row-level security. Admin-only: read and write both require accounts.manage
-- for an account in scope. No delete; disconnecting sets status instead, and a
-- row dies with its account via the cascade.
-- ---------------------------------------------------------------------------

alter table public.client_integrations enable row level security;

create policy "accounts.manage sees client integrations" on public.client_integrations
  for select to authenticated
  using (private.has_permission('accounts.manage') and private.can_access_account(account_id));

create policy "accounts.manage creates client integration" on public.client_integrations
  for insert to authenticated
  with check (private.has_permission('accounts.manage') and private.can_access_account(account_id));

create policy "accounts.manage edits client integration" on public.client_integrations
  for update to authenticated
  using (private.has_permission('accounts.manage') and private.can_access_account(account_id))
  with check (private.has_permission('accounts.manage') and private.can_access_account(account_id));
