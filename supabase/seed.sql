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
insert into public.client_configs (account_id, display_name, workspace_label, kind, features, nav_labels, accent) values
  (
    '00000000-0000-4000-b000-0000000000d1', 'Wella One', 'Wella One', 'client',
    array['home', 'work', 'organic-social', 'campaigns', 'community', 'creators', 'scope', 'reports', 'approvers', 'invoices'],
    '{"work": "My Tasks", "organic-social": "Social"}'::jsonb,
    '#BB0C2F'
  ),
  (
    '00000000-0000-4000-b000-0000000000d2', 'L''Oréal', 'L''Oréal', 'client',
    array['home', 'work', 'organic-social', 'campaigns', 'reports', 'approvers'],
    '{"organic-social": "Social"}'::jsonb,
    null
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

-- ---------------------------------------------------------------------------
-- Feature-domain demo data (brands, delivery, campaigns, calendar, reports,
-- approvals, invoices, scope, contacts). Two accounts so client isolation is
-- provable: Wella One (rich) and L'Oréal (lean). All invented.
-- ---------------------------------------------------------------------------

insert into public.brands (id, account_id, slug, name, lead) values
  ('00000000-0000-4000-c000-000000000001', '00000000-0000-4000-b000-0000000000d1', 'wella',        'Wella Professionals', 'Priya Nair'),
  ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-b000-0000000000d1', 'harbour',      'Harbour & Hale',      'Tom Fisher'),
  ('00000000-0000-4000-c000-000000000003', '00000000-0000-4000-b000-0000000000d1', 'ode',          'Ode Studio',          'Jess Okoro'),
  ('00000000-0000-4000-c000-0000000000d1', '00000000-0000-4000-b000-0000000000d2', 'loreal-paris', 'L''Oréal Paris',      'Amir Manager');

insert into public.deliverables (account_id, brand_id, title, owner, channel, stage, due_date, status) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'Ultimate Repair — creator reels (×4)', 'Jess Okoro', 'Instagram', 'Edit',  date '2026-12-18', 'in_review'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'F1 Academy takeover — hero film',      'Marco Silva','YouTube',   'Edit',  date '2026-12-19', 'due_soon'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'Ultimate Color glaze — salon tutorial','Aisha Bello','TikTok',    'Shoot', date '2026-12-22', 'on_track'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000002', 'Gifting reel — 3× cutdowns',           'Marco Silva','Instagram', 'Review',date '2026-12-19', 'in_review'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000003', 'Always-on static pack',                'Tom Fisher', 'Instagram', 'Live',  null,              'delivered'),
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-c000-0000000000d1', 'Elvive — hero film',                   'Amir Manager','YouTube',  'Edit',  date '2026-12-20', 'on_track');

insert into public.campaigns (account_id, brand_id, name, window_label, status, delivered_count, total_count) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'Make It Strong',             'Nov – Jan', 'live',     11, 16),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'Ultimate Color — 10 Weeks',  'Dec – Feb', 'live',      5, 12),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'F1 Academy Takeover',        'Dec',       'in_build',  2,  9),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000002', 'Gifting Edit',               'Dec',       'live',      6,  8),
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-c000-0000000000d1', 'Elvive Relaunch',            'Jan',       'in_build',  1, 10);

insert into public.content_posts (account_id, brand_id, scheduled_at, platform, caption, status) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', timestamptz '2026-12-01 09:00+00', 'Instagram', 'Ultimate Repair — the 90-second rescue', 'published'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', timestamptz '2026-12-17 17:00+00', 'Instagram', 'SS27 backstage — the undone wave',       'scheduled'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', timestamptz '2026-12-19 09:00+00', 'TikTok',    'Ask for Wella: find your shade',         'needs_approval'),
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-c000-0000000000d1', timestamptz '2026-12-18 10:00+00', 'Instagram', 'Elvive teaser',                          'scheduled');

insert into public.reports (account_id, brand_id, period_label, reach, engagement, delta_pct, status) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'November 2026', 2100000, 168000,  26, 'published'),
  ('00000000-0000-4000-b000-0000000000d1', null,                                   'December 2026', null,    null,   null, 'in_progress'),
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-c000-0000000000d1', 'November 2026', 1500000, 110000,  12, 'published');

insert into public.approvals (account_id, brand_id, item, kind, waiting_on, status) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'Ultimate Repair — creator reel v2', 'Campaign asset', 'Elena Marsh', 'waiting'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'F1 Academy — hero film v3',         'Campaign asset', 'Ravi Shah',   'changes_requested'),
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-c000-0000000000d1', 'Elvive — hero film v1',             'Campaign asset', 'Claire Dubois','waiting');

insert into public.invoices (account_id, brand_id, number, period, amount_pence, due_date, status) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'CF-2041', 'December retainer',            2400000, date '2026-12-31', 'sent'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'CF-2039', 'Campaign — Make It Strong',    1650000, date '2027-01-02', 'sent'),
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-c000-0000000000d1', 'CF-2050', 'December retainer',            1800000, date '2026-12-31', 'sent');

insert into public.scope_lines (account_id, brand_id, sold, delivered) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 16, 10.5),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000002',  8,  6),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000003',  4,  4),
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-c000-0000000000d1', 12,  3);

insert into public.client_contacts (account_id, brand_id, name, role, access, last_active_at) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'Elena Marsh', 'Brand director, UK',        'approver', now() - interval '2 hours'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-c000-000000000001', 'Ravi Shah',   'Social & influencer lead',  'approver', now() - interval '5 hours'),
  ('00000000-0000-4000-b000-0000000000d2', '00000000-0000-4000-c000-0000000000d1', 'Claire Dubois','Brand manager',            'approver', now() - interval '1 day');

insert into public.audit_log (account_id, actor_id, actor_email, action, target) values
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-a000-0000000000d2', 'demo-staff@example.com', 'approval.requested', 'Ultimate Repair — creator reel v2'),
  ('00000000-0000-4000-b000-0000000000d1', '00000000-0000-4000-a000-0000000000d3', 'demo-wella@example.com', 'approval.changes_requested', 'F1 Academy — hero film v3');

-- ---------------------------------------------------------------------------
-- Legal documents: DRAFT templates for Alex to edit and publish. Placeholder
-- content only — the [bracketed] parts need real values and a lawyer's review.
-- Nothing here is published; the public legal pages stay empty until Alex says so.
-- ---------------------------------------------------------------------------
insert into public.legal_documents (slug, title, body, status, version, updated_by) values
  ('terms', 'Terms of Service',
   E'# Terms of Service\n\n> DRAFT — not yet published. Pending legal review and Alex''s sign-off.\n\n**Last updated:** [date]\n\nThese terms govern use of Campfire Hub ("the Service"), operated by [Campfire legal entity], [address].\n\n## 1. Who may use the Service\nThe Service is invite-only, for Campfire staff and its clients. Accounts are personal and must not be shared.\n\n## 2. Acceptable use\n[Summarise, or cross-reference the Acceptable Use policy.]\n\n## 3. Client data and confidentiality\nEach client''s data is walled off from every other client. [State ownership, confidentiality and the Data Processing Agreement.]\n\n## 4. Availability, liability and termination\n[Service levels, limitation of liability, how access ends.]\n\n## 5. Governing law\n[Jurisdiction.]\n\n_Contact: [email]._',
   'draft', 1, '00000000-0000-4000-a000-0000000000d1'),
  ('privacy', 'Privacy Policy',
   E'# Privacy Policy\n\n> DRAFT — not yet published. Pending legal review and Alex''s sign-off.\n\n**Last updated:** [date]\n\n[Campfire legal entity] is the controller for personal data in Campfire Hub.\n\n## What we collect\nName, work email, and in-app activity needed to run the Service. Sign-in is a one-time code; we store no passwords.\n\n## Why, and our lawful basis\n[Purpose and lawful basis per GDPR / UK GDPR.]\n\n## Your rights\nAccess, rectification, erasure, portability and objection. Archived data is deleted after 30 days; you can request an export first. [How to exercise rights.]\n\n## Sharing and sub-processors\nWe use [Supabase, hosting, email]. See the sub-processor list. We do not sell or share personal data for advertising.\n\n## International transfers\n[Where data is processed, and the safeguards.]\n\n## California (CCPA/CPRA)\n[Consumer rights and how to exercise them.]\n\n_Contact: [privacy email]._',
   'draft', 1, '00000000-0000-4000-a000-0000000000d1'),
  ('cookies', 'Cookie Policy',
   E'# Cookie Policy\n\n> DRAFT — not yet published. Pending legal review and Alex''s sign-off.\n\n**Last updated:** [date]\n\nCampfire Hub uses only the cookies it needs to keep you signed in and secure. [Confirm: strictly necessary only.]\n\n## Essential cookies\nSession and security cookies. These cannot be turned off without breaking sign-in.\n\n## Analytics / non-essential\n[None today. If any are added, list them here and add a consent banner.]',
   'draft', 1, '00000000-0000-4000-a000-0000000000d1'),
  ('dpa', 'Data Processing Agreement',
   E'# Data Processing Agreement\n\n> DRAFT — not yet published. Pending legal review and Alex''s sign-off.\n\n**Last updated:** [date]\n\nThis DPA forms part of the agreement between [Campfire legal entity] ("Processor") and the Client ("Controller") for personal data processed in Campfire Hub.\n\n## Subject matter and duration\n[Scope, duration.]\n\n## Nature and purpose\nHosting and processing the Client''s campaign, approval and contact data within the Service.\n\n## Security measures\nRow-level isolation per client, access control at every layer, an audit log, and 30-day deletion of archived data.\n\n## Sub-processors\n[List and the Client''s right to object.]\n\n## International transfers and sub-processor terms\n[SCCs / safeguards.]',
   'draft', 1, '00000000-0000-4000-a000-0000000000d1'),
  ('acceptable-use', 'Acceptable Use Policy',
   E'# Acceptable Use Policy\n\n> DRAFT — not yet published. Pending legal review and Alex''s sign-off.\n\n**Last updated:** [date]\n\nDon''t use Campfire Hub to break the law, access another client''s data, share your account, or disrupt the Service. [Expand as needed.]',
   'draft', 1, '00000000-0000-4000-a000-0000000000d1');

-- API keys: demo rows (hashes are placeholders — real keys store a strong hash).
insert into public.api_keys (name, prefix, token_hash, status, created_by, last_used_at) values
  ('Scoro sync',       'cfh_live_9f2', 'demo-not-a-real-hash-1', 'active',  '00000000-0000-4000-a000-0000000000d1', now() - interval '2 minutes'),
  ('Reporting export', 'cfh_live_4ab', 'demo-not-a-real-hash-2', 'active',  '00000000-0000-4000-a000-0000000000d1', now() - interval '1 day'),
  ('Old Zapier hook',  'cfh_live_71c', 'demo-not-a-real-hash-3', 'revoked', '00000000-0000-4000-a000-0000000000d1', now() - interval '41 days');

-- Invitations: one staff, one client-scoped, both pending.
insert into public.invitations (email, role_id, account_id, status, invited_by) values
  ('new.starter@campfire.example', 'team_member', null,                                   'pending', '00000000-0000-4000-a000-0000000000d1'),
  ('brand.contact@wella.example',  'client_user', '00000000-0000-4000-b000-0000000000d1', 'pending', '00000000-0000-4000-a000-0000000000d1');
