# CLAUDE.md

Guidance for Claude and other AI assistants working in this repo. People should
read it too: it is the short version of how Hub is built and the rules that
must not be broken.

## What this is

Campfire Hub: a client hub for Campfire (a creative-led influencer agency).
Campfire staff and their clients sign in to see approvals, delivery,
performance and tools, each client walled off from every other client.

It is inspired by Foundry but is its own codebase. The plan it is built from is
in the artifact linked from the kickoff message; this file is the ground truth
for the code.

**Status:** early. The foundations (auth, roles, permissions, account scoping)
and a few starter pages exist. Much of the plan is not built yet.

## Stack

- **Next.js 16**, App Router, React 19, TypeScript. Hosted on Vercel.
- **Supabase** (Postgres + Auth) is Hub's own database. Access is through
  `@supabase/ssr`.
- **CreatorLab (.NET)** will be called server-side for performance data. Not
  built yet.
- Sign-in is **invite only**: a work email, then a 6-digit code. No passwords,
  no sign-up.

This is a newer Next.js than your training data. Before writing framework code,
read the bundled docs in `node_modules/next/dist/docs/`. Note in particular:

- Middleware is now **`proxy.ts`** (`src/proxy.ts`), not `middleware.ts`.
- `cacheComponents` is on, so **reading the session is dynamic**: anything that
  reads auth must sit behind a `<Suspense>` boundary. Layouts must not read auth.

## The rules that must not be broken

These come from the plan ("Roles and permissions"). Tests enforce them; do not
weaken a test to get past it.

1. **Blocked unless allowed.** Every page and API route is listed in
   `src/lib/auth/routes.ts` with the permission it needs. A path not in that
   registry is refused by the proxy. A new page or route with no entry, or that
   does not call its guard, **fails `src/lib/auth/routes.test.ts`**. There is no
   "open by default".

2. **Check on the server, in every layer.** Hiding a link is not access control.
   The order is: proxy → page/route guard → Postgres row-level security. The
   database is the last line and does not trust the app.

3. **A client user only ever sees their own accounts.** Enforced by RLS in
   `supabase/migrations`, proven by `supabase/tests/client-isolation.test.ts`.
   When you add a table with client-visible data, add RLS scoped to the account
   and a test, in the same change.

4. **Staff-only permissions never apply to clients**, even if granted by mistake
   (database trigger + the read path in `my_permissions`).

5. **Archive, don't delete.** People and accounts get an `archived_at`, which
   ends access at once. No `DELETE` policies.

6. **Never log, email or expose another client's data.** Demo data is all made
   up; never put a real client's name or figures in `supabase/seed.sql`.

## How authorization is wired

One registry, one check, used everywhere.

- `src/lib/auth/routes.ts` — every route and its rule (`public`, `signedIn`, or
  a `permission`). Routes with an `[accountId]` are also account-scoped.
- `src/lib/auth/authorize.ts` — the single pure decision function.
- `src/proxy.ts` — runs `authorize` on every request before anything renders.
- `src/lib/auth/guard.ts` — `requirePage`, `withRoute` and `requirePermission`
  repeat the check where data is read. **Call these; do not roll your own.**
- `public.my_access()` (a Postgres function) returns who you are and what you
  may do. `src/lib/auth/load-auth-state.ts` reads it once per request.
- The sidebar (`src/lib/auth/nav.ts`) is generated from the same registry, so it
  can never offer a page that would refuse you.

### Adding a page or route

1. Add its path to `ROUTES` in `src/lib/auth/routes.ts` with the right rule. Add
   `nav` only for a top-level product (see "Clean sidebar rules" in the plan;
   aim for 7 or fewer).
2. In a `page.tsx`, call `await requirePage("<its route id>", params)` inside a
   `<Suspense>` boundary, before reading any data.
3. In a `route.ts`, wrap each export: `export const GET = withRoute("<id>", …)`.
4. For a server action, call `requirePermission(...)` at the top: actions are
   reachable by POST from any page and must check for themselves.
5. Run `npm run verify`.

## Design

`DESIGN.md` at the repo root is the brand's hard constraints (colour, type,
spacing, components). It wins over anything else. Use the `--cf-*` CSS variables
in `src/app/globals.css`; never a raw hex. If a design needs something not in
`DESIGN.md`, stop and ask rather than inventing a value. UK English throughout.

The hub is **light by default**. Dark is an optional treatment: add `.theme-dark`
to the `.hub` element. Both come from the same surface tokens scoped on `.hub`,
so never hard-code a light or dark colour in a component. Retint per client only
through the accent tokens (`ClientTheme`), never by editing component CSS.

## Components

There is **one** component library: `src/components/hub/ui.tsx` (server) and
`ui-client.tsx` (client, for anything with state). `docs/components.md` is the
catalogue (what each is for, its import, when to use it); `/design-system` is the
live reference. **Use the library. Do not hand-roll markup for anything it
already covers, and do not add inline `style` margins or padding** — spacing
comes from the `--cf-*` tokens and the primitives. If a pattern is missing, add
it to the library with token-based CSS, then use it; don't one-off it in a page.

Rules that keep the UI uniform:

- **Cards:** `Card` / `StatCard`. A row of stat cards shares one plane: label →
  figure → footer pinned to the bottom. Never a bare `.hub-card` with inline margins.
- **Tables:** `DataTable` + `rowCells`. One table style everywhere.
- **Forms:** `Field` wrapping `Input` / `Textarea` / `Select`. Validate on blur
  and submit, show inline errors, cap length with `maxLength`, and enforce the
  same rules on the server action (a POST can skip the form). Keep shared field
  rules next to the feature, e.g. `src/lib/clients/validation.ts`.
- **Motion:** the `--cf-motion-*` tokens and `cf-animate-*` classes; no ad-hoc
  durations. `prefers-reduced-motion` is handled globally.

## Demo entry (hidden)

Clicking the wordmark on the sign-in page signs in a fixed demo user, so Hub can
be shown to Campfire without an invite. It is gated by `DEMO_LOGIN_ENABLED` and
only reaches the made-up demo account. See `src/lib/auth/demo.ts`. Keep it off
anywhere that holds real data.

## Commands

- `npm run dev` — local dev server (needs `.env.local`; see ONBOARDING.md).
- `npm run verify` — typecheck, lint, unit tests, build, database tests. **Run
  before every push.** CI runs the same on every PR.
- `npm run db:start` / `db:reset` / `db:stop` — the local Supabase stack.
- `npm test` — unit tests only. `npm run test:db` — database tests (needs the
  local stack running).

## Working here

- Keep the one-registry, one-check shape. A new way in (API, MCP, a cron) gets
  the same `authorize` and the same account scope, or it is a side door.
- Add the test with the code, not after.
- Write for the next person: short, plain comments on the why, not the what.
