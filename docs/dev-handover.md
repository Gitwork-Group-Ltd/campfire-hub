# Campfire Hub: developer handover

A short orientation for the team picking this up. It tells you what Hub is, the
rules you must not break, how to run it, what's done, and what to build next.
For the per-feature wiring detail, read `HANDOVER.md` at the repo root. This note
is the map; that one is the manual.

## What Hub is

A client hub for Campfire, a creative-led influencer agency. Campfire staff and
their clients sign in to see approvals, delivery, performance and tools. The hard
promise: **a client only ever sees their own accounts**, enforced in the
database, not just the UI.

Early-stage. The foundations (auth, roles, permissions, account scoping, the data
model) are built and tested. Much of the product reads demo data and needs
pointing at the live database. Several systems are external and not built yet.

## Read these first, in order

1. `CLAUDE.md` — how Hub is built and the rules that must not be broken.
2. `DESIGN.md` — the brand's hard constraints (colour, type, spacing). It wins.
3. `HANDOVER.md` — what's built, what isn't, and how to wire each piece.
4. `docs/data-model.md`, `docs/compliance.md`, `docs/wella-feedback.md` — the data
   layer, the legal posture, and the client's feedback backlog.

## The rules that matter (don't weaken the tests)

1. **Blocked unless allowed.** Every page and route is listed in
   `src/lib/auth/routes.ts` with the permission it needs. A path not in the
   registry is refused. `routes.test.ts` fails if a page or route has no entry or
   skips its guard.
2. **Check on the server, in every layer.** Order is: proxy (`src/proxy.ts`) →
   page/route guard (`src/lib/auth/guard.ts`) → Postgres row-level security. The
   database is the last line and does not trust the app.
3. **Client isolation is in the database.** RLS in `supabase/migrations`, proven
   by `supabase/tests/`. Add a client-visible table and you add RLS scoped to the
   account **and** a test, in the same change.
4. **Archive, don't delete.** People and accounts get `archived_at`, which ends
   access at once. No `DELETE` policies. (Hard deletion happens later, via the
   30-day retention purge, not in the app.)

One registry, one check, used everywhere. A new way in (API, MCP, a cron) gets
the same `authorize` and the same account scope, or it's a side door.

## Get it running

```bash
npm install
cp .env.example .env.local   # fill in Supabase + demo values; see ONBOARDING.md
npm run dev
```

- `npm run verify` — typecheck, lint, unit tests, build, database tests. **Run
  before every push.** CI runs the same.
- `npm run db:start` / `db:reset` / `db:stop` — the local Supabase stack (needs
  Docker locally).
- `npm test` — unit only. `npm run test:db` — database tests (needs the stack up).

Sign-in is invite only: a work email, then a 6-digit code. For demos, clicking
the wordmark on the sign-in page signs in a fixed demo user (gated by
`DEMO_LOGIN_ENABLED`). Switch personas from the sidebar to prove RLS from a
staff, admin or client point of view.

## Stack gotchas (this is Next.js 16, not your training default)

- Middleware is **`src/proxy.ts`**, not `middleware.ts`.
- `cacheComponents` is on, so **reading the session is dynamic**. Anything that
  reads auth sits behind a `<Suspense>` boundary; **layouts must not read auth**.
  Public pages that read per-request data (e.g. `/legal/[slug]`) need the same
  Suspense treatment.
- Read the bundled framework docs in `node_modules/next/dist/docs/` before
  writing framework code.
- One component library: `src/components/hub/ui.tsx` (server) and
  `ui-client.tsx` (client). Use it. Spacing and colour come from the `--cf-*`
  tokens in `src/app/globals.css`; never a raw hex, never inline margins. Light
  is default; dark is `.theme-dark` on the `.hub` element. Retint per client only
  through the accent tokens.

## Where the important bits live

| What | Where |
| --- | --- |
| Route registry + rules | `src/lib/auth/routes.ts` |
| The one decision function | `src/lib/auth/authorize.ts` |
| Page / route / action guards | `src/lib/auth/guard.ts` |
| Who-you-are contract | `public.my_access()`, `src/lib/auth/access.ts` |
| Sidebar (generated from routes) | `src/lib/auth/nav.ts`, `src/components/hub/hub-chrome.tsx` |
| Schema + RLS | `supabase/migrations/**` |
| Isolation tests | `supabase/tests/**` |
| Generated DB types | `src/lib/supabase/database.types.ts` |
| Importable DB bundle | `db/` (schema, seed, compat shim, import script) |

## What's built and tested

- Auth, roles, permissions, RLS, account scoping.
- Route registry and the one-check authorization model.
- The full product shell and every section screen (most still read demo arrays).
- Feature-domain schema + RLS + isolation tests (brands, delivery, campaigns,
  content, reports, approvals, invoices, scope, contacts, audit log).
- Brand theme studio with contrast/accessibility checks.
- **Legal documents admin** (`/legal`): draft, edit, publish; public pages at
  `/legal/<slug>`.
- **API key management** (Settings): create (shown once, hash stored), revoke.
- **Invitations** (Settings): create and revoke, staff-scoped.
- **Data export + 30-day erasure**: JSON export, `purge_archived()`.
- Integration connect/disconnect per client (`/integrations`).

At time of writing `npm run verify` covers **162 unit + 65 database tests**.

## What's not built, and why

These need a system or an answer that isn't in the repo yet. Each has a fuller
note in `HANDOVER.md`.

| Piece | What's missing |
| --- | --- |
| Section pages on live data | Mechanical: swap demo arrays for RLS-scoped reads. Recipe in `docs/data-model.md`. |
| CreatorLab performance (.NET) | External API + how Hub authenticates to it. |
| Integration OAuth | Real connect flow; today a toggle only writes a status row. |
| Hub REST API | The endpoints keys authenticate, plus a middleware that hashes the bearer token, loads the owner's permissions and stamps `last_used_at`. |
| MCP server | Separate OAuth server, read-only first, permission checked every call. |
| Outbound email | Send the invite and the sign-up-code flow that consumes the token. |
| Schedule the purge | A daily job calling `purge_archived()`. |
| Legal acceptance tracking | Record who accepted which version, when. |
| Per-account feature toggles | The Settings switches are presentational; needs a table + wiring. |
| Knowledge Engine (VPS) | Groundwork only: `src/lib/knowledge/engine.ts` is the seam. Future. |

## Suggested order of work

1. Point the section pages at the live database (mechanical, high value).
2. CreatorLab read path (unblocks performance across the product).
3. Integration OAuth, then the REST API + key middleware, then MCP.
4. Invite email + acceptance tracking; schedule the retention purge.
5. Per-account feature toggles. Knowledge Engine when the VPS exists.

## Environments and deployment

- **Live database**: Supabase project `campfire-hub-demo`
  (`jozmrjieivbdtttdjfnv`), region `eu-west-2` (London). Its schema matches the
  repo migrations and the demo data is seeded.
- **Hosting**: **Vercel** — <https://campfire-hub.vercel.app> (team "Dan's
  projects", project `campfire-hub`, Hobby plan). Netlify is retired (out of
  credits); `netlify.toml` can go. Env vars (`NEXT_PUBLIC_SUPABASE_*`,
  `DEMO_LOGIN_*`) are set in Vercel for Production and Preview.
- **Production deploys**: the Vercel Production Branch is not yet set to the
  working branch, so a push builds a **preview**, not production — the live URL
  only moves when a build is redeployed to production (dashboard → Promote). Fix
  once in Vercel → Settings → Git → Production Branch (or merge to `main`), then
  pushes go live automatically.
- **Data-transfer flag**: on Hobby, functions run in the US while the database is
  in London, so there's an EU/UK to US hop. `vercel.json` pins `lhr1`; it takes
  effect on **Pro**. Upgrading removes the hop. See `docs/compliance.md`.
- **Default branch**: development is on `claude/kind-ramanujan-4de8qd`, which is
  the repo's default branch. Branch and PR against that, not `main`.
- Migrations are applied to the live project in order; keep the repo migrations
  and the live schema in step. The `db/` bundle lets a new environment import the
  whole schema and demo data in one go.

## Handover checklist

- [ ] Read `CLAUDE.md` and `DESIGN.md`.
- [ ] Get the local stack running and `npm run verify` green.
- [ ] Sign in with the demo login; switch personas to see RLS in action.
- [ ] Get Alex's answers to the open questions in `HANDOVER.md`.
- [ ] Set the Vercel Production Branch (or merge to `main`) so pushes go live;
      upgrade to Pro for the London region.
- [ ] Pick up the work in the order above.

Keep the one-registry, one-check shape. Add the test with the code, not after.
