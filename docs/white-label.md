# White-label foundation

How Hub is set up so Campfire can onboard a client, turn features on or off,
rename a menu item (its label, never its function) and change accent colours,
without a fork and without weakening access control.

This is a **foundation**, not the finished role tree. It is deliberately small
and explicit so the next dev can extend it. Read `CLAUDE.md` first for the
one-registry, one-check model; this doc is the layer on top.

## The one rule

> Config can only **narrow** or **relabel**. It can never grant.

A persona's effective access is:

```
permission allows the route   AND   the client's config enables its feature
```

Both checks live in the single `authorize()` decision, so there is no second
code path to keep in step. Turning a feature on does not give anyone a
permission they lack; turning it off hides it from everyone, however senior.
Row-level security in Postgres is still the last line and does not trust any of
this.

## Where it lives

```
src/lib/clients/
  features.ts   The catalogue of toggleable product features, and which routes
                each one owns (featureForRoute).
  config.ts     ClientConfig: per-client features, nav label overrides, accent
                theme, brand set, display name. The resolver and helpers.
  admin.ts      Read model for the Clients admin page.
  config.test.ts

src/app/(hub)/clients/
  page.tsx           The admin page (gated on accounts.manage).
  clients-manager.tsx Interactive UI: create, toggle, assign.
  actions.ts         Server actions, each re-checking accounts.manage.

supabase/migrations/20261221000000_client_configs.sql
  The client_configs table + account_members.is_lead + RLS + my_access.
```

The live source of a client's config is the **database** (`client_configs`),
read through `my_access()` and carried on `access.clientConfig`. The configs in
`config.ts` (`WELLA`, `CAMPFIRE_INTERNAL`) are the fallback when an account has
no row yet, and the staff internal view.

Wired into the existing model in three places, nowhere else:

- `src/lib/auth/authorize.ts` — after the permission check, a route whose
  feature is disabled for the client is refused (`isRouteEnabled`).
- `src/lib/auth/nav.ts` — the sidebar applies the client's label overrides.
- `src/components/hub/chrome-server.tsx` — workspace label, display name and
  (optional) accent theme come from the client's config.

Because the gate is in `authorize()`, the proxy, the page guards and the sidebar
all honour it automatically. A disabled feature is not just hidden; its routes
are refused.

## A feature

A `FeatureKey` in `features.ts` is one product area a client can have or not:

```ts
"home" | "work" | "organic-social" | "campaigns" | "creators" | "scope"
  | "reports" | "team" | "people" | "approvers" | "invoices" | "tools" | "settings"
```

Each maps to the routes it owns. Routes not owned by any feature (sign-in, the
account switch, developer tools) are infrastructure and are never feature-gated.

## A client

A `ClientConfig` in `config.ts`:

```ts
{
  id: "wella",
  displayName: "Wella One",
  workspaceLabel: "Wella One",     // shown as the scope in the chrome
  kind: "client",                   // "internal" for Campfire staff
  brandIds: ["lumen", "harbour", …],// the houses within the client
  features: ["home", "work", "organic-social", "campaigns", "scope",
             "reports", "approvers", "invoices"],
  navLabels: { work: "My Tasks", "organic-social": "Social" },
  theme: { "--cf-orange": "#…" },   // optional accent override, omit to inherit
}
```

The resolver `clientConfigFor(access)` returns:

- staff (or signed-out) → `CAMPFIRE_INTERNAL` (every feature, default labels)
- a client → `CLIENTS[accountId]`, falling back to `WELLA`

## For an admin, in the product

An admin (anyone with `accounts.manage`, i.e. the Admin or Owner role) gets a
**Clients** item in the sidebar. From there:

- **Onboard a client.** "New client" → name, workspace label, the features they
  get, an optional account manager and accent. This creates the account, its
  config and the manager's membership in one go. Data isolation is already
  handled by RLS on the new account.
- **Turn a feature on or off.** Click a feature on a client's card. It saves
  straight away; the nav item appears or disappears and its routes open or
  return "forbidden".
- **Assign an account manager.** Pick a staff member from the client's card. They
  become the account's lead and gain access to it.

Nothing here can grant access a role does not have: the admin page only writes
config and membership, and the effective rule is still permission AND feature.

## For a developer, in code

**Onboard a client in code (seed or fixtures).** Insert a `client_configs` row
for the account. The `CLIENTS` map and `WELLA` in `config.ts` are only the
fallback for an account with no row.

**Rename a menu item.** Set an entry in the client's `nav_labels`, e.g.
`{ "work": "My Tasks" }`. Label only: the route id, its permission and its page
are untouched, so "rename" can never become "re-wire".

**Change accent colours.** Set the client's `accent` (a hex). It is applied as
the `--cf-orange` lead hook by `ClientTheme` in `chrome-server.tsx`, scoped to
`.hub`, so only the signed-in product retints. Use only `--cf-*` variables;
stay within `DESIGN.md`.

## The three demo personas

Defined in `src/lib/auth/demo.ts`, each a **real user with a real role**, so
every view the switcher produces comes from the real permission + RLS model, not
a front-end pretence.

| Persona | Role | Config | What they see |
| --- | --- | --- | --- |
| Campfire · Admin | `admin` (see-all) | Campfire internal | Full sidebar, all brands |
| Campfire · Account manager | `account_manager` | Campfire internal | Delivery + approvals; no Invoices, Settings, Developers |
| Wella One · Client | `client_admin` (+`invoices.view`) | Wella One | Home, My Tasks, Social, Campaigns, Scope & delivery, Reports, Approvers, Invoices |

Note the Wella client has `tools.view` from their role, but **Tools is still
hidden** because "tools" is not in Wella's `features`. That is the config
narrowing independently of permissions, which is the point of the layer.

The switcher (`src/components/hub/demo-switcher.tsx`) appears only in demo mode
(`DEMO_LOGIN_ENABLED=true`) and only when signed in as a demo persona. Each
button is a server-side password sign-in as that user. See `demo.ts` for why
this is safe and why the demo world must never hold real data.

## What this is not, yet

- Not the full role tree. The three personas are a demonstration; the real role
  and permission set is in `src/lib/auth/permissions.ts` and the migrations, and
  will grow.
- The Clients admin page covers create, feature toggles and account-manager
  assignment. Editing labels and accents after creation, archiving a client, and
  managing a client's own people are still to build.
- Per-account demo data. Every client currently renders the same invented world
  (`src/lib/demo/data.ts`); real per-account data comes with the data sources.

## The product backlog for Wella

The client-specific setup Wella asked for (role-based access, manual vs auto
fields, collapse-by-default, equal weight for influencer and organic, more
colour and visuals) is tracked in the Wella One action plan, linked from the
kickoff. Treat it as the "what to build next" list on top of this foundation.
