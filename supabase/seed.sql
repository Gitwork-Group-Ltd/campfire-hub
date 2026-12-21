-- Local development data only. Never runs against production.
-- Every name here is made up. NEVER put a real client's name or data in this file.
--
-- Sign in at http://localhost:3000/sign-in with any of these emails. The code
-- arrives in the local mail viewer at http://127.0.0.1:54324.

insert into auth.users (
  instance_id, id, aud, role, email, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-000000000001', 'authenticated', 'authenticated', 'owner@example.com',        now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-000000000002', 'authenticated', 'authenticated', 'am@example.com',           now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-000000000003', 'authenticated', 'authenticated', 'client-one@example.com',   now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-000000000004', 'authenticated', 'authenticated', 'client-two@example.com',   now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  -- The three demo personas behind the hidden demo entry and its switcher.
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000000d1', 'authenticated', 'authenticated', 'demo-admin@example.com',   now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000000d2', 'authenticated', 'authenticated', 'demo-staff@example.com',   now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000000d3', 'authenticated', 'authenticated', 'demo-wella@example.com',   now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

-- Each demo persona gets the same password so the hidden demo login and its
-- switcher (both server-side) can sign in. Demo-only credential for a made-up
-- world; never shown to the browser. Keep DEMO_LOGIN_PASSWORD in env matching it.
update auth.users
  set encrypted_password = extensions.crypt('campfire-demo-7Rk2Qp9x', extensions.gen_salt('bf'))
  where email in ('demo-admin@example.com', 'demo-staff@example.com', 'demo-wella@example.com');

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text, 'email',
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       now(), now(), now()
from auth.users
where email like '%@example.com';

insert into public.profiles (id, email, full_name, role_id) values
  ('00000000-0000-4000-a000-000000000001', 'owner@example.com',      'Olive Owner',        'owner'),
  ('00000000-0000-4000-a000-000000000002', 'am@example.com',         'Amir Manager',       'account_manager'),
  ('00000000-0000-4000-a000-000000000003', 'client-one@example.com', 'Cleo Client-One',    'client_admin'),
  ('00000000-0000-4000-a000-000000000004', 'client-two@example.com', 'Theo Client-Two',    'client_user'),
  -- The three demo personas. Each is a real user with a real role, so each view
  -- the switcher produces comes from the real permission + RLS model.
  --   admin  Campfire admin: every product permission and see-all.
  --   staff  Campfire account manager: delivery + approvals, one client, no admin.
  --   client Wella One: the client's own view, their account only.
  ('00000000-0000-4000-a000-0000000000d1', 'demo-admin@example.com', 'Robin Ashworth',     'admin'),
  ('00000000-0000-4000-a000-0000000000d2', 'demo-staff@example.com', 'Sam Ellison',        'account_manager'),
  ('00000000-0000-4000-a000-0000000000d3', 'demo-wella@example.com', 'Nadia Rahman',       'client_admin');

-- The client persona also sees invoices (the Wella plan gives clients a billing
-- view). invoices.view is not staff-only, so a client may hold it. This is a
-- grant on top of the role, the plan's "role, then exceptions".
update public.profiles
  set permission_grants = array['invoices.view']
  where email = 'demo-wella@example.com';

insert into public.accounts (id, name, is_demo) values
  ('00000000-0000-4000-b000-000000000001', 'Test Client One', false),
  ('00000000-0000-4000-b000-000000000002', 'Test Client Two', false),
  -- Two configured demo clients, so the admin's client management has something
  -- to show. More can be created live from the Clients admin page.
  ('00000000-0000-4000-b000-0000000000d1', 'Wella One',       true),
  ('00000000-0000-4000-b000-0000000000d2', 'L''Oréal',        true);

insert into public.account_members (account_id, user_id, is_lead) values
  ('00000000-0000-4000-b000-000000000001', '00000000-0000-4000-a000-000000000002', false),
  ('00000000-0000-4000-b000-000000000001', '00000000-0000-4000-a000-000000000003', false),
  ('00000000-0000-4000-b000-000000000002', '00000000-0000-4000-a000-000000000004', false),
  -- The staff and client personas are members of Wella One; Sam (staff) is the
  -- assigned account manager. The admin persona has accounts.seeAll, so it needs
  -- no membership to see any account.
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-a000-0000000000d2', true),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-a000-0000000000d3', false),
  -- L'Oréal has Amir (staff) assigned as its account manager.
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-a000-000000000002', true);

-- The white-label config for each client. Wella One mirrors the plan (delivery,
-- performance, invoices; "Work" shown as "My Tasks", "Organic social" as
-- "Social"). L'Oréal is a leaner set, to show the feature toggles make a real
-- difference between two clients on the same product.
insert into public.client_configs (account_id, display_name, workspace_label, kind, features, nav_labels) values
  (
    '00000000-0000-4000-b000-0000000000d1', 'Wella One', 'Wella One', 'client',
    array['home', 'work', 'organic-social', 'campaigns', 'scope', 'reports', 'approvers', 'invoices'],
    '{"work": "My Tasks", "organic-social": "Social"}'::jsonb
  ),
  (
    '00000000-0000-4000-b000-0000000000d2', 'L''Oréal', 'L''Oréal', 'client',
    array['home', 'work', 'organic-social', 'campaigns', 'reports', 'approvers'],
    '{"organic-social": "Social"}'::jsonb
  );

-- Demo integration connections, so the Integrations admin area shows a realistic
-- mix. Connection state only — never credentials (those live server-side). Wella
-- One is wired to most sources; L'Oréal is leaner, with one in an error state to
-- show the status handling.
insert into public.client_integrations (account_id, integration_key, status, last_synced_at) values
  ('00000000-0000-4000-b000-0000000000d1', 'creatorlab', 'connected', now() - interval '2 hours'),
  ('00000000-0000-4000-b000-0000000000d1', 'scoro',      'connected', now() - interval '1 day'),
  ('00000000-0000-4000-b000-0000000000d1', 'slack',      'connected', now() - interval '20 minutes'),
  ('00000000-0000-4000-b000-0000000000d1', 'gdrive',     'connected', now() - interval '3 days'),
  ('00000000-0000-4000-b000-0000000000d1', 'meta',       'connected', now() - interval '5 hours'),
  ('00000000-0000-4000-b000-0000000000d1', 'stripe',     'connected', now() - interval '6 hours'),
  ('00000000-0000-4000-b000-0000000000d1', 'tiktok',     'error',     now() - interval '2 days'),
  ('00000000-0000-4000-b000-0000000000d2', 'creatorlab', 'connected', now() - interval '4 hours'),
  ('00000000-0000-4000-b000-0000000000d2', 'scoro',      'connected', now() - interval '2 days'),
  ('00000000-0000-4000-b000-0000000000d2', 'meta',       'connected', now() - interval '1 hour'),
  ('00000000-0000-4000-b000-0000000000d2', 'gdrive',     'connected', now() - interval '5 days'),
  ('00000000-0000-4000-b000-0000000000d2', 'stripe',     'error',     now() - interval '3 days');
