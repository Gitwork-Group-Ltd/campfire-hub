# Compliance and data protection

> **Not legal advice, and not final.** This is an engineering posture: what Hub
> already does, the obligations it has to meet, and the decisions someone has to
> make. The binding documents (Terms, Privacy Policy, DPA, Cookie Policy) and the
> jurisdiction coverage must be drafted or reviewed by a **qualified lawyer**.
> **Alex signs each off.** Nothing here should go live as legal text until then.

## What Hub holds, and who's who

- **Personal data:** the names, work emails and in-app activity of Campfire staff
  and client users. Plus client operational data (campaigns, approvals, invoices).
- **Likely roles** (confirm with counsel): Campfire is the **controller** for its
  own users. For a client brand's personal data inside Hub, Campfire is probably a
  **processor or joint controller** for that client — which drives the client DPA.
- **Processors / sub-processors** today: Supabase (database + auth), Netlify
  (hosting; Vercel if migrated), Google (sign-in code email), and later CreatorLab
  and the Knowledge Engine. Each needs a DPA and a place on a published
  sub-processor list.

## Regimes to cover

UK GDPR and EU GDPR, the ePrivacy rules (cookies/consent), and **CCPA/CPRA** for
California. Treat these as the baseline; counsel decides whether others (e.g.
Canada PIPEDA, Australia, other US states) apply to Campfire's footprint. Don't
claim "global" coverage without that review.

## What Hub already does well

These are real, and worth stating in the eventual security/trust page:

- **Strong isolation (Art. 32 security).** Row-level security means a client's
  data is walled off in the database, not just the UI, and it's tested
  (`supabase/tests/`). Confidentiality is the hard part and it's done.
- **Data minimisation.** Invite-only, no passwords, no sign-up, a 6-digit code.
  Hub asks for little and stores little.
- **Accountability.** The append-only `audit_log` (+ `log_event()`) records who
  did what — the backbone of breach detection and Art. 30 records.
- **Server-side checks at every layer** (proxy → guard → RLS).

## Gaps and decisions (for Alex + counsel)

| # | Obligation | Decision / work needed |
| --- | --- | --- |
| 1 | Privacy notice & lawful basis | Write a Privacy Policy; state lawful basis per purpose. |
| 2 | Right of access & portability | **Built.** Settings → Data & retention exports one account's data as JSON (`exportAccountData`, gated on `accounts.manage`). The policy around who may request and how to verify them is still Alex's to set. |
| 3 | **Right to erasure** | **Decided + built.** Archiving ends access at once; `purge_archived()` then hard-deletes archived accounts and people **30 days later**, with a JSON export available first. One carve-out to confirm with counsel: invoices and other records with a legal retention period (tax) may need to outlive the 30 days — if so, exclude them from the purge rather than weakening it. |
| 4 | Cookies & consent (ePrivacy/CPRA) | Confirm Hub uses only essential session cookies. If any analytics/non-essential cookie is added, a consent banner + a consent log are required. |
| 5 | **International transfers** | **Finding:** the database is in London (Supabase `eu-west-2`) but Netlify's functions run in **Ohio (`us-east-2`)** — an EU/UK→US transfer in processing. GDPR transfer rules (SCCs / adequacy) apply. Moving hosting to **Vercel in London** (already pending) largely removes this. Flag until then. |
| 6 | Sub-processor DPAs & list | Sign DPAs with Supabase, the host, Google, CreatorLab, the Knowledge Engine; publish a sub-processor list. |
| 7 | Retention schedule | **Partly built.** `purge_archived(interval)` deletes archived data past a cut-off (default 30 days) and is `service_role`-only. Still to do: **schedule it** (a daily cron / Supabase scheduled function calling `purge_archived()`), and confirm the per-type schedule, including the invoice carve-out in row 3. |
| 8 | Breach process | Document the 72-hour notification path (who, how). The audit log aids detection. |
| 9 | Client DPA | A Campfire↔client data-processing agreement. Campfire's current **Template Contract Agreement** is a client-services contract (good tone/entity template), **not** a DPA or a platform ToS — those are separate instruments. |
| 10 | CCPA/CPRA specifics | Confirm Hub does not "sell/share" data (it shouldn't), add the required disclosures and a consumer-request route. |
| 11 | Age / children | Almost certainly out of scope (B2B), but confirm and state it. |

## Documents to produce (templates → counsel → Alex)

Platform **Terms of Service**, **Privacy Policy**, **Cookie Policy**,
client-facing **DPA**, **sub-processor list**, **Acceptable Use**. Base the tone
and the Campfire entity details on the existing contract template; the substance
is counsel's.

## Engineering seams — what's built, what's left

Built this round:

- **Legal documents**: `legal_documents` table + the `/legal` admin area. Alex
  drafts, edits and publishes Terms, Privacy, Cookies, DPA and Acceptable Use;
  published versions render at `/legal/<slug>`. Each carries a version and a
  "last updated" stamp. Five drafts are seeded, ready for his words.
- **Data export** (`exportAccountData`) in Settings → Data & retention.
- **Erasure / retention**: `purge_archived()` hard-deletes archived data after
  30 days; archive still ends access immediately.

Still to build (small, once the policy is set):

- **Acceptance tracking** — record who accepted which legal version and when
  (mirrors the audit-log pattern). The versioning is in place; the capture isn't.
- **Schedule the purge** — a daily job calling `purge_archived()`.
- **Consent log** table + cookie banner, only if a non-essential cookie lands.

The blocker for the rest is the decisions and the legal text, not the code.
