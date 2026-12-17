# Handover

How to take this foundation and wire it to real data and services. Read
`CLAUDE.md` first for the rules that must not be broken, and `DESIGN.md` for the
brand constraints. This file is about picking the work up from here.

## What you're getting

A working Next.js 16 + Supabase foundation with the hard parts done:

- **Auth and access control.** Invite-only email-code sign-in, staff vs client
  users, roles, a fixed permission list, Postgres row-level security, and the
  "blocked unless allowed" route registry. A client user provably cannot see
  another client's rows (`supabase/tests/client-isolation.test.ts`).
- **One registry, one check, every layer.** `src/lib/auth/routes.ts` lists every
  page and route with the permission it needs; `authorize.ts` is the single
  decision; `proxy.ts` runs it on every request; `guard.ts` repeats it where
  data is read; RLS is the last line. The sidebar is generated from the same
  registry, so it can never offer a page that would refuse you.
- **The full product shell as navigable screens.** Sidebar, staff dashboard, and
  every section from the plan: Work, Organic social, Campaigns, Scope & delivery,
  Reports, Team, People, Approvers, Tools, Invoices, Settings (Integrations, API
  keys, feature toggles), the client Account home, and an API & MCP docs page.

**What is NOT real yet:** all the figures, tables and integration states on those
screens are demo data. They exist so Campfire can click through the product and
so you have a labelled slot for every feature. Wiring them to live sources is the
work described below.

## Run it locally

See `ONBOARDING.md` for the full setup. Short version:

```bash
npm install
npm run db:start      # local Supabase (Docker)
npm run db:reset      # apply migrations + seed
npm run dev
```

`npm run verify` runs typecheck, lint, unit tests, build and the database tests.
Run it before every push; CI runs the same.

## Where the demo data lives

All invented data is in **`src/lib/demo/data.ts`** (brands, deliverables,
campaigns, posts, reports, scope, team, people, approvals, tools, integrations,
API keys, feature toggles, invoices). Each section page imports from there. To
make a section real, replace the import with a server-side data call and keep the
same shape, or adjust the component to the real shape. Nothing else needs to move.

The demo entry (clicking the wordmark on sign-in) is in `src/lib/auth/demo.ts`,
gated by `DEMO_LOGIN_ENABLED`. Keep it **off** anywhere that holds real data.

## How to wire each piece

Everything new goes through the same `authorize` and account scope, or it's a
side door. The steps to add a page or route are in `CLAUDE.md`.

### 1. Real application data (Supabase)

The database is yours to extend. For each feature (deliverables, approvals,
campaigns, reports, invoices, …):

1. Add a table in `supabase/migrations`, with `account_id` on anything
   client-visible.
2. Add **RLS** scoped to the account, and a test in
   `supabase/tests/`, in the same change (CLAUDE.md rule 3).
3. Replace the demo import in the matching `src/app/.../page.tsx` with a
   server-side Supabase query. RLS means you don't filter by account in app code;
   the database only returns rows the person may see.

### 2. Performance (CreatorLab .NET API)

The Performance tiles (Reports, and the Account home) are placeholders. To make
them real:

- Call the .NET API **server-side only** (never from the browser), from a server
  component or a route handler.
- Map each Hub account to its CreatorLab id.
- Show "last updated" times, and show a gap as a gap, never as zero.
- For the demo account, return made-up figures so a demo never touches live data.

This needs Alex's answers on the CreatorLab endpoints and how Hub authenticates
to them (see "Open questions" below).

### 3. Integrations (Settings → Integrations)

The Integrations table is static. Real version:

- Workspace connections (Slack, Google Drive, CreatorLab, accounting) set up once
  by an Admin.
- Account connections (a client's ad accounts) approved by the client via a
  short-lived link, so no one at Campfire handles their password.
- Store tokens encrypted, refresh them, and surface state: connected, needs
  reconnect, failing.

### 4. API keys and the Hub API

The API keys table is static. Real version: create keys in Settings, show the
full key once, store only a hash, keep a prefix to tell keys apart, record last
used, allow revoke. A key inherits its owner's permissions. Build the REST
endpoints listed on the **Developers** page (`/developers`) over the same actions
the website uses.

### 5. MCP server

The `/developers` page documents the intended MCP tools. Build a separate MCP
server that signs in over OAuth (PKCE), acts as the signed-in person, groups
tools by product, checks permission on **every** call, and starts read-only.

## Feature toggles

`src/lib/demo/data.ts` `FEATURES` is a stand-in. Real version: a table of
features switched on/off per account, with a default for new accounts. A
switched-off feature should leave that account's sidebar **and** have its API
routes refuse requests, not just be hidden.

## Deployment

The live demo runs on **Netlify** (`netlify.toml`, `@netlify/plugin-nextjs`) only
because it was the quickest way to get Campfire a clickable link. The plan's
target is **Vercel**. Either works; the app is standard Next.js. Environment
variables needed: `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and the `DEMO_LOGIN_*` set (only where a
demo is wanted).

## Open questions for Alex (block real wiring)

From the plan, still unanswered:

1. Does Supabase stay as Hub's own database, with .NET only for CreatorLab? Or
   does everything go through .NET?
2. Which CreatorLab endpoints exist, how does Hub authenticate, and does
   CreatorLab know which client owns which campaign?
3. Campfire's real staff roles, and does every staff member see every account?
4. Can one client have several brands, and should a client user see all of them?
5. Should clients see money (invoices, spend)? Who on the client side?
6. Which tools and which integrations go live first?
7. Who uses the MCP server first, staff or clients?

## Picking it up: a short checklist

- [ ] Read `CLAUDE.md` and `DESIGN.md`.
- [ ] Get Alex's answers to the questions above.
- [ ] For each real feature: table + RLS + test, then swap the demo import.
- [ ] Keep every new page/route in `routes.ts` with its permission, and call its
      guard. `npm run verify` fails if you don't.
- [ ] Turn the demo off wherever real client data lands.
- [ ] Move hosting to Vercel if that's the decision.
