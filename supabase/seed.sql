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
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-a000-0000000000d0', 'authenticated', 'authenticated', 'demo@example.com',          now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

-- The demo user gets a password so the hidden demo login (server-side) can sign in.
-- This is a demo-only credential for an account of made-up data; it is never shown
-- to the browser. Keep DEMO_LOGIN_PASSWORD in env matching this value.
update auth.users
  set encrypted_password = extensions.crypt('demo-hub-local-2026', extensions.gen_salt('bf'))
  where email = 'demo@example.com';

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
  -- The hidden demo entry (clicking the logo) signs in as this user. A staff
  -- account manager so the demo shows the full staff hub, but assigned to the
  -- demo brand only (no see-all), so it still sees nothing beyond the demo.
  ('00000000-0000-4000-a000-0000000000d0', 'demo@example.com',       'Demo Viewer',        'account_manager');

-- The demo represents a full Campfire view for pitching, so grant it the admin
-- product permissions on top of its role (the plan's "role, then exceptions").
-- It still has no accounts.seeAll, so its account scope stays the demo brand
-- only and client isolation is unchanged.
update public.profiles
  set permission_grants = array['integrations.manage', 'api.keys', 'demo.manage', 'tools.manage', 'invoices.view']
  where email = 'demo@example.com';

insert into public.accounts (id, name, is_demo) values
  ('00000000-0000-4000-b000-000000000001', 'Test Client One', false),
  ('00000000-0000-4000-b000-000000000002', 'Test Client Two', false),
  ('00000000-0000-4000-b000-000000000099', 'Demo Brand',      true);

insert into public.account_members (account_id, user_id) values
  ('00000000-0000-4000-b000-000000000001', '00000000-0000-4000-a000-000000000002'),
  ('00000000-0000-4000-b000-000000000001', '00000000-0000-4000-a000-000000000003'),
  ('00000000-0000-4000-b000-000000000002', '00000000-0000-4000-a000-000000000004'),
  ('00000000-0000-4000-b000-000000000099', '00000000-0000-4000-a000-0000000000d0');
