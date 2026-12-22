# Data model

The tables behind the client hub, and the one rule that holds across all of
them: **every client-facing row carries an `account_id`, and row-level security
means a client only ever sees their own accounts.** Check it in the database,
not just the app (CLAUDE.md rule 3).

All of this lives in `supabase/migrations`. The importable copy is in `db/`
(see `db/README.md`). Types are generated into
`src/lib/supabase/database.types.ts`.

## Foundations (`20261216000000_roles_permissions_accounts.sql`)

| Table | What it holds |
| --- | --- |
| `permissions` | The 17 permissions, matching `src/lib/auth/permissions.ts`. |
| `roles`, `role_permissions` | Roles and what each grants. Staff-only permissions never reach a client (trigger + read path). |
| `accounts` | A client account. `is_demo`, `archived_at`. |
| `profiles` | A person who can sign in. `kind` staff/client, `archived_at` ends access at once. |
| `account_members` | Which staff/client user belongs to which account; `is_lead`. |
| `client_configs` | Per-client white-label: display name, workspace label, enabled `features`, renamed `nav_labels`, accent. Config can only narrow or relabel, never grant. |
| `client_integrations` | Per-account service connections (state only, never credentials). |

`public.my_access()` returns one JSON contract (who you are, your permissions,
your account ids, your client config). `src/lib/auth/access.ts` parses it. The
private helper functions — `has_permission`, `can_access_account`,
`is_active_staff`, `can_see_profile` — are what every RLS policy calls.

## Feature domains (`20261222100000_feature_domains.sql`)

All account-scoped. Columns are normalised: real dates, integer pence, status
enums. The app maps a status to its label and tone (see below); presentation
never lives in the row.

| Table | Key columns | Who can read | Who can write |
| --- | --- | --- | --- |
| `brands` | `slug`, `name`, `lead` | `delivery.view` | `delivery.edit` |
| `deliverables` | `title`, `owner`, `channel`, `stage`, `due_date`, `status` | `delivery.view` | `delivery.edit` |
| `campaigns` | `name`, `window_label`, `status`, `delivered_count`, `total_count` | `delivery.view` | `delivery.edit` |
| `content_posts` | `scheduled_at`, `platform`, `caption`, `status` | `delivery.view` | `delivery.edit` |
| `reports` | `period_label`, `reach`, `engagement`, `delta_pct`, `status` | `performance.view` | `delivery.edit` |
| `approvals` | `item`, `kind`, `waiting_on`, `status`, `decided_by/at` | `approvals.view` | insert `delivery.edit`; decide `approvals.decide` |
| `invoices` | `number`, `period`, `amount_pence`, `currency`, `due_date`, `status` | `invoices.view` | `accounts.manage` |
| `scope_lines` | `sold`, `delivered` (days) | `delivery.view` | `delivery.edit` |
| `client_contacts` | `name`, `role`, `access`, `last_active_at` | `approvals.view` | `users.invite` |
| `audit_log` | `actor_id/email`, `action`, `target`, `detail`, `at` | `accounts.manage` (seeAll for workspace rows) | `log_event()` only |

Every table also has `account_id`, `created_at`, and `brand_id` where a brand
applies. The ones people archive (`brands`, `deliverables`, `campaigns`,
`client_contacts`) have `archived_at`. There are **no delete policies** anywhere:
archive, don't delete (CLAUDE.md rule 5).

`public.log_event(account, action, target, detail)` is the only way to write the
audit log. It is `security definer` but stamps the real caller (`auth.uid()`),
and refuses an account the caller can't see.

### Status values → label + tone

Statuses are stored as plain text with a check constraint. The read model turns
each into the `{ label, tone }` the UI shows (the same `Tone` type as
`src/lib/demo/data.ts`). Suggested mapping:

| Table | Status → label (tone) |
| --- | --- |
| `deliverables` | `on_track`→On track (ok), `in_review`→In review (warn), `due_soon`→Due soon (warn), `blocked`→Blocked (bad), `delivered`→Delivered (accent) |
| `campaigns` | `live`→Live (ok), `in_build`→In build (warn), `complete`→Complete (accent), `paused`→Paused (neutral) |
| `content_posts` | `published`→Published (accent), `scheduled`→Scheduled (neutral), `needs_approval`→Needs approval (warn), `approved`→Approved (ok), `draft`→Draft (neutral) |
| `reports` | `in_progress`→In progress (warn), `published`→Published (accent) |
| `approvals` | `waiting`→Waiting (warn), `changes_requested`→Changes requested (bad), `approved`→Approved (ok) |
| `invoices` | `draft`→Draft (neutral), `sent`→Sent (warn), `paid`→Paid (ok), `overdue`→Overdue (bad) |

Keep that mapping in one place per feature (e.g. `src/lib/delivery/status.ts`)
so a page never hard-codes a tone.

## Wiring a page from demo data to the database

Today the section pages read the invented arrays in `src/lib/demo/data.ts`, so
the demo is rich without a database round-trip. The tables above are the real
shape. To wire a page to live data:

1. Add a read model next to the feature, e.g. `src/lib/delivery/queries.ts`:
   ```ts
   import { createClient } from "@/lib/supabase/server";
   export async function listDeliverables() {
     const supabase = await createClient();
     const { data } = await supabase
       .from("deliverables")
       .select("id, title, owner, channel, stage, due_date, status, brands(name)")
       .order("due_date", { ascending: true });
     return (data ?? []).map(toDeliverableView); // maps status → {label, tone}, date → "Thu 18 Dec"
   }
   ```
   RLS scopes the rows to the caller's accounts, so there is no `where account_id`
   to write and no way to leak another client's data.
2. Call it in the `page.tsx` **after** `requirePage(...)`, inside the existing
   `<Suspense>` boundary.
3. Drop the `src/lib/demo/data.ts` import from that page.

The read model is the only seam that changes if Hub later moves off Supabase —
see "Swapping the backend" in `HANDOVER.md`.
