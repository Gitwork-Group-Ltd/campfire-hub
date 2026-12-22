# Handover

How to take this foundation and wire it to real data and services. Read
`CLAUDE.md` first for the rules that must not be broken, and `DESIGN.md` for the
brand constraints. This file is about picking the work up from here.

New to the project? Start with [`docs/dev-handover.md`](docs/dev-handover.md): a
short orientation note (the rules, how to run it, what's built, the order of
work). This file is the per-feature manual it points to.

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
- **The real data model, account-scoped with RLS.** Ten client-facing tables
  (brands, deliverables, campaigns, content_posts, reports, approvals, invoices,
  scope_lines, client_contacts) plus an append-only audit_log, each with
  row-level security and an isolation test. See `docs/data-model.md`. An
  importable copy of the whole database is in `db/` (`db/README.md`), and
  TypeScript types are generated into `src/lib/supabase/database.types.ts`.

**What is NOT real yet:** the section pages still read the invented arrays in
`src/lib/demo/data.ts`, so the demo stays rich without a database round-trip. The
tables above are the real shape those pages map onto; CreatorLab performance,
integration OAuth, the Hub API, the MCP server and the Knowledge Engine are
external and not built. Wiring each is described below.

## Status at a glance

| Area | State | Where |
| --- | --- | --- |
| Auth, roles, permissions, RLS | **Built + tested** | `src/lib/auth/`, foundations migration |
| Route registry / one-check authorization | **Built + tested** | `src/lib/auth/routes.ts`, `routes.test.ts` |
| Product shell + every section screen | **Built** (reads demo data) | `src/app/(hub)/**` |
| Feature-domain schema + RLS + isolation tests | **Built + tested** | `supabase/migrations/20261222100000_feature_domains.sql`, `supabase/tests/` |
| Importable DB bundle + generated types | **Built** | `db/`, `src/lib/supabase/database.types.ts` |
| Brand theme studio (contrast / accessibility) | **Built** | `/clients/theme` |
| Audit log + `log_event()` | **Built + tested** | feature-domains migration |
| Section pages reading live DB (not demo arrays) | **Not wired** (mechanical, recipe in `docs/data-model.md`) | per page |
| Performance figures (CreatorLab .NET) | **Not built** (external) | §2 below |
| Integration connect/disconnect (per client) | **Built** | `/integrations`, `client_integrations` |
| Integration OAuth (real credentials) | **Not built** (external) | §3 below |
| API key management (create/revoke) | **Built + tested** | Settings, `api_keys` |
| Hub REST API (the endpoints keys authenticate) | **Not built** | §4 below |
| MCP server | **Not built** | §5 below |
| Knowledge Engine (second brain / VPS) | **Groundwork only** | §6 below |
| Invitations (admin UI, create/revoke) | **Built + tested** | Settings, `invitations` |
| Outbound email (send the invite) | **Not built** (external) | plan phase 1 |
| Legal documents admin (draft/edit/publish) | **Built + tested** | `/legal`, `legal_documents` |
| Data export + 30-day erasure | **Built + tested** | Settings, `purge_archived()` |
| Legal text + data-protection sign-off | **Needs counsel + Alex** | `docs/compliance.md` |

"Built + tested" means `npm run verify` covers it (162 unit + 65 database tests
at time of writing). "Not built (external)" means it needs a system or an
answer that isn't in this repo yet (see "Open questions").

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

The tables already exist — brands, deliverables, campaigns, content_posts,
reports, approvals, invoices, scope_lines, client_contacts, audit_log — each
account-scoped with RLS and an isolation test (`docs/data-model.md`). What's left
per feature is to point its page at the database instead of the demo array:

1. Add a read model next to the feature, e.g. `src/lib/delivery/queries.ts`,
   that runs the Supabase query and maps each row to the view shape (status →
   `{label, tone}`, dates to display strings). The full recipe, with the
   status→tone table, is in `docs/data-model.md` → "Wiring a page".
2. Call it in the `page.tsx` after `requirePage(...)`, inside the existing
   `<Suspense>`, and drop the `src/lib/demo/data.ts` import. RLS scopes the rows,
   so there is no `where account_id` to write and no way to leak another client.

To add a **new** table, follow CLAUDE.md rule 3: table with `account_id`, RLS
scoped to the account, and an isolation test, in the same change. Then
`scripts/build-db-bundle.sh` (verify runs it) keeps `db/` in step.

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

### 3. Integrations (`/integrations`)

**Connect/disconnect is built.** The `/integrations` page lists each client and
toggles connections, persisted in `client_integrations` with a status
(connected / needs reconnect / failing). The catalogue of services is in
`src/lib/integrations/catalogue.ts`.

What's left is the **real OAuth**: today a toggle just writes the status row.
Replace `setIntegrationAction` with a real connect flow —

- Account connections (a client's ad accounts) approved by the client via a
  short-lived link, so no one at Campfire handles their password.
- Store tokens encrypted, refresh them, keep surfacing the same three states.

### 4. API keys and the Hub API

**Key management is built.** Settings → API keys creates a key (the full
`cfh_live_…` is shown once, only a SHA-256 hash is stored, a prefix is kept to
tell keys apart), lists keys, and revokes them. RLS gates it on `api.keys`.

What's left is the **API itself**: build the REST endpoints listed on the
**Developers** page (`/developers`) over the same server actions the website
uses, and a middleware that hashes the incoming bearer token, looks it up in
`api_keys`, loads the owner's permissions, and stamps `last_used_at`. A key must
never do more than its owner.

### 5. MCP server

The `/developers` page documents the intended MCP tools. Build a separate MCP
server that signs in over OAuth (PKCE), acts as the signed-in person, groups
tools by product, checks permission on **every** call, and starts read-only.

### 6. Knowledge Engine (the "second brain")

Campfire plans a self-hosted data engine on a VPS — a local model, a vector
store and a retrieval API — that Hub will query. It is not built; the seam is in
place so the live engine slots in without changing callers.

- `src/lib/knowledge/engine.ts` is the contract: a server-only `KnowledgeEngine`
  interface, config read from `KNOWLEDGE_ENGINE_URL` / `KNOWLEDGE_ENGINE_API_KEY`
  at call time, and a guarded `getKnowledgeEngine()` that throws clearly until
  the VPS exists.
- It is **server-side only** (the URL and key never reach the browser) and
  **account-scoped**: every call takes an `accountId`, and the caller checks
  access first, exactly like CreatorLab. Send `account_id` to the engine too, so
  it can enforce its own scope as a second line.
- To make it live: implement `createKnowledgeEngine(cfg)` with `fetch`, keep the
  method signatures, set the two env vars. A "Knowledge Engine" integration is
  already in the catalogue, so it shows in Settings → Integrations.

### 7. Legal documents (`/legal`, built)

An admin area where Alex drafts, edits and publishes the platform's legal
documents. `legal_documents` holds slug, title, markdown body, status, version
and a "last updated" stamp (`updated_at` + `updated_by`). Five drafts are seeded
(Terms, Privacy, Cookies, DPA, Acceptable Use) so he starts from a shape, not a
blank page.

- `/legal` (admin, `accounts.manage`): a card per document — edit the title and
  body, set an effective date, **Save draft**, then **Publish**. Drafts stay
  internal; publishing puts the document on its public page.
- `/legal/[slug]` (public): the published version, rendered through a small,
  injection-safe markdown subset (headings, bold, blockquote, paragraphs).
- Still to build: **acceptance tracking** (who accepted which version, when).

### 8. Invitations and data retention (Settings, built)

- **Invitations**: Settings → Invitations invites a work email with a role,
  optionally scoped to one client account; lists and revokes pending ones. Rows
  land in `invitations`. The only missing piece is the **outbound email** (§ none
  yet) and the sign-up-code flow that consumes the invite token.
- **Data export**: Settings → Data & retention exports one account's data as JSON
  (`exportAccountData`).
- **Erasure**: archiving ends access at once; `purge_archived()` hard-deletes
  archived accounts and people after 30 days. It is `service_role`-only — **wire
  a daily job** to call it. See `docs/compliance.md` for the policy and the one
  carve-out (invoices / tax retention) to confirm with counsel.

## Feature toggles

`src/lib/demo/data.ts` `FEATURES` is a stand-in, and the switches on Settings are
presentational. Real version: a table of features switched on/off per account,
with a default for new accounts. A switched-off feature should leave that
account's sidebar **and** have its API routes refuse requests, not just be hidden.

## Swapping the backend (off Supabase)

Supabase is Hub's own store today, but the plan may move Hub's data into
CreatorLab or Spark and reuse what's already there ("no new database"). The code
is arranged so that swap touches a small, named set of files, not the pages.

**Everything that touches the database is in these places:**

- `src/lib/supabase/{server,browser,env}.ts` — the only places a client is
  created. Point these at the new backend.
- `src/lib/auth/load-auth-state.ts` — identity. Calls `getClaims()` (who is
  signed in) and the `my_access()` RPC (what they may do).
- `src/lib/auth/access.ts` `parseAccess()` — the shape `my_access()` must return.
- `src/lib/clients/admin.ts`, `src/lib/integrations/admin.ts` — the read models
  for the admin pages. The `.from(...)` queries live here, not in the pages.
- `src/app/**/actions.ts` and the `route.ts` handlers — the writes and API reads.
- `supabase/migrations/**`, `supabase/tests/**`, `supabase/seed.sql` — schema,
  row-level security and the isolation test.

Pages call typed read models (`loadClientsAdmin(client)`) and server actions;
they don't build queries. To move a feature you rewrite its read model and its
action, and the page is unchanged.

**The one contract to preserve.** All identity funnels through one function,
`my_access()`, which returns this JSON (parsed by `parseAccess`):

```json
{
  "user_id": "…", "email": "…", "full_name": "…",
  "role": "admin", "kind": "staff",
  "permissions": ["accounts.manage"],
  "account_ids": ["…"], "see_all_accounts": true,
  "client_config": null
}
```

For a client, `kind` is `"client"` and `client_config` carries their
white-label (`display_name`, `workspace_label`, `features`, `nav_labels`,
`accent`). Reproduce that one function on the new backend and the whole app —
proxy, guards, sidebar, white-labelling — keeps working unchanged.

**What the new backend must still guarantee**, however it's built:

1. **Account scope.** A client's reads can only ever return their own accounts.
   Postgres RLS does this today; without RLS you must filter every read by the
   person's `account_ids` on the server, and never trust the app to do it.
2. **Staff-only permissions never reach clients** — a client granted
   `accounts.manage` by mistake still can't use it.
3. **`archived_at` ends access at once**, and nothing is hard-deleted.
4. The CreatorLab/.NET calls apply the same scope: Hub asks only for the accounts
   the person may see.

Keep the idea behind `supabase/tests/client-isolation.test.ts` whatever the
store: a test that signs in as one client and proves it cannot read another's
rows.

## Deployment

The live demo runs on **Vercel**: <https://campfire-hub.vercel.app> (team
"Dan's projects", project `campfire-hub`, **Hobby** plan for now). It builds from
the `claude/kind-ramanujan-4de8qd` branch against the **London Supabase** project
(`jozmrjieivbdtttdjfnv`, `eu-west-2`). Netlify is retired (the account ran out of
build credits); `netlify.toml` can be deleted once nobody relies on it.

Environment variables needed: `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and the `DEMO_LOGIN_*` set (only where a
demo is wanted). They are set in Vercel for Production and Preview.

Two things to know about how production updates:

1. **The Vercel Production Branch is not yet set to the working branch.** So a
   push to `claude/kind-ramanujan-4de8qd` builds a **preview**, not production,
   and the live URL does not move on its own. Until this is fixed, production is
   updated by redeploying the latest build to production (Vercel dashboard →
   the deployment → Promote / Redeploy to Production). **Fix it once** in
   Vercel → Settings → Git → Production Branch (set it to the working branch, or
   merge the work to `main` and deploy that); then pushes go live automatically.
2. **Region.** `vercel.json` pins `lhr1` (London) to sit next to the database.
   Region pinning needs a **Pro** plan; on Hobby, functions run in the US
   regardless, which reintroduces the cross-region hop (see compliance below).
   Upgrading to Pro activates London.

## Wella One feedback

The CS / Influencer / Social teams' feedback on the demo is captured, condensed
for engineering, in `docs/wella-feedback.md`: every point by page, with the
small unambiguous wins separated from the larger items that need Alex's sign-off.
One item is already done in this build — the content-calendar post preview
(OS04). Most of the rest is product work, not just code; take it with Alex.

## Open questions for Alex (block real wiring)

From the plan, still unanswered:

1. Does Supabase stay as Hub's own database, with .NET only for CreatorLab? Or
   does everything go through .NET? (The Dec 21 backlog leans towards building
   Hub's data inside CreatorLab/Spark with no new database — see "Swapping the
   backend".)
2. Which CreatorLab endpoints exist, how does Hub authenticate, and does
   CreatorLab know which client owns which campaign?
3. Campfire's real staff roles, and does every staff member see every account?
4. Can one client have several brands, and should a client user see all of them?
5. Should clients see money (invoices, spend)? Who on the client side?
6. Which tools and which integrations go live first?
7. Who uses the MCP server first, staff or clients?

## Compliance and data protection

`docs/compliance.md` sets out Hub's data-protection posture: what it already does
well (RLS isolation, audit log, data minimisation, data export, and 30-day
erasure of archived data via `purge_archived()`), and the obligations still open
for GDPR, UK GDPR, CCPA/CPRA and cookies. One thing to flag early: the demo
processes data across regions while on Vercel's **Hobby** plan (database in
London, functions in the US). `vercel.json` pins London (`lhr1`), which takes
effect on **Pro**; upgrading removes the hop. The binding documents (Terms,
Privacy, DPA, Cookie Policy) are seeded as **drafts in `/legal`** for Alex to
edit and publish, but the substance must be drafted or reviewed by a lawyer;
**Alex signs each off** before publishing.

## Picking it up: a short checklist

- [ ] Read `CLAUDE.md` and `DESIGN.md`.
- [ ] Get Alex's answers to the questions above.
- [ ] For each real feature: table + RLS + test, then swap the demo import.
- [ ] Keep every new page/route in `routes.ts` with its permission, and call its
      guard. `npm run verify` fails if you don't.
- [ ] Turn the demo off wherever real client data lands.
- [ ] Set the Vercel Production Branch (or merge to `main`) so pushes go live;
      upgrade to Pro to activate the London region.
