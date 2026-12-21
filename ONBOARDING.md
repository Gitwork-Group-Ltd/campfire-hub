# Onboarding: Campfire Hub

Everything you need to run Hub on your own machine and understand how it fits
together. If you only read one other file, read `CLAUDE.md`.

## What Hub is

A client hub for Campfire. Staff and clients sign in to see approvals, delivery,
performance and tools for the accounts they are allowed to see. The core
promise: a client can only ever see their own data. That rule is built into the
database, not just the screens.

Inspired by Foundry, but its own codebase and Campfire's to own.

## Before you start

You need:

- **Node 22** and npm (`node -v` should say 22).
- **Docker**, running. The local Supabase stack runs in containers.
- The **Supabase CLI**, which comes with the project (`npx supabase …`).

## Set up

```bash
npm install
```

Start the local Supabase stack (first run downloads images, so it is slow):

```bash
npm run db:start
```

When it finishes it prints a block of URLs and keys. You need two of them:
`API_URL` and `PUBLISHABLE_KEY`. You can reprint them any time with:

```bash
npx supabase status -o env
```

Create your local env file:

```bash
cp .env.example .env.local
```

Then fill in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL` → the `API_URL` (usually `http://127.0.0.1:54321`).
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → the `PUBLISHABLE_KEY`.
- `DEMO_LOGIN_ENABLED=true` to try the hidden demo entry locally.
- `DEMO_LOGIN_PASSWORD` is already set to match the demo user in the seed; leave
  it as is for local.

`.env.local` is git-ignored. Never commit it.

Load the schema and the made-up local data:

```bash
npm run db:reset
```

Run the app:

```bash
npm run dev
```

Open http://localhost:3000. It redirects you to sign in.

## Signing in locally

Two ways:

1. **Email code.** Enter one of the seeded emails below, then open the local
   mail viewer at http://127.0.0.1:54324 to read the 6-digit code.
2. **Demo entry.** With `DEMO_LOGIN_ENABLED=true`, click the "Campfire Hub"
   wordmark on the sign-in page. It signs you in as a demo persona, and a
   switcher in the demo banner flips between the three (admin, staff, client).

### Seeded people (local only)

| Email | Role | Sees |
| --- | --- | --- |
| `owner@example.com` | Owner | Everything |
| `am@example.com` | Account manager | Test Client One only |
| `client-one@example.com` | Client admin | Test Client One only |
| `client-two@example.com` | Client user | Test Client Two only |
| `demo-admin@example.com` | Admin (demo) | Everything |
| `demo-staff@example.com` | Account manager (demo) | Wella One only |
| `demo-wella@example.com` | Client admin (demo) | Wella One only |

Sign in as `client-one` and you will see one account. That is the isolation rule
working: there is no way to reach another client's data.

## How it is put together

```
src/
  proxy.ts                 Runs on every request. Blocks anything not allowed.
  app/                     Pages and API routes (App Router).
  lib/
    auth/
      routes.ts            THE registry: every route and the permission it needs.
      authorize.ts         The one permission check (pure function).
      guard.ts             requirePage / withRoute / requirePermission.
      permissions.ts       The permission id list (mirrors the database).
      access.ts            Shape of "who is asking".
      nav.ts               Sidebar, generated from the registry.
      demo.ts              Hidden demo entry.
    supabase/
      server.ts            Supabase client for server code (respects RLS).
      browser.ts           Supabase client for sign-in in the browser.
supabase/
  migrations/              The schema: roles, permissions, accounts, RLS.
  seed.sql                 Local made-up data. No real client ever.
  tests/                   Database tests, incl. client isolation.
DESIGN.md                  Brand rules. Wins over everything. Use --cf-* tokens.
CLAUDE.md                  The rules, in short. Read it.
```

The one idea to hold onto: **one registry, one check, every layer.** A request
is checked in the proxy, again in the page or route, and again by the database.
The sidebar is built from the same registry. Every new way in (an API, an MCP
server later) goes through the same check, or it is a side door.

## The check before you push

```bash
npm run verify
```

It runs, in order: typecheck, lint, unit tests, a production build, and the
database tests. The database tests need the local stack up (`npm run db:start`);
if it is down they are skipped locally, but CI always runs them.

CI (`.github/workflows/verify.yml`) runs the exact same thing on every pull
request, with a real Supabase stack, so the client-isolation test runs there too.

## What exists and what doesn't

**Built:** invite-only email-code sign-in, the demo entry, roles and the
permission list, row-level security, the proxy and server guards, the generated
sidebar, and starter pages (Home, Accounts, an account page, sign-in, no-access).

**Not built yet (see the plan):** approvals, delivery, performance from
CreatorLab, the tools repository, feature toggles, the demo reset, invitations,
the audit log, the public API, integrations and the MCP server. Several answers
are still needed from Alex before some of these start.

## Common tasks

- **Change the schema:** add a file in `supabase/migrations/`, then
  `npm run db:reset`. New client-visible tables need RLS scoped to the account
  and a test, in the same change.
- **Add a page or route:** follow "Adding a page or route" in `CLAUDE.md`.
- **Reset your local data:** `npm run db:reset`.
- **Stop everything:** `npm run db:stop`.
