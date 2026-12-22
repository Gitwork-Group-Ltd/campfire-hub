# Wella One — feedback backlog

Source: **Wella One Demo Feedback Matrix** (CS session with Claire / Ellysia,
11 Dec 2026, plus Influencer and Social team columns). This is the condensed,
engineering-facing version: every point, grouped by demo page, with type and
status. Full context and wording live in the sheet.

Most of this is **product work that needs Alex's sign-off**, not code that can
just be written — the matrix itself marks many rows "Needs decision". The
engineering reading below separates the small, unambiguous wins from the rest.

## Actioned in this build

- **OS04 — Calendar post preview.** Hovering (or focusing) a post on the content
  calendar now shows a quick preview card (thumbnail + caption + status). The
  thumbnail is decorative demo art; the real app shows the asset image.
  `src/app/(hub)/organic-social/page.tsx`.

## Quick wins (small, no product decision needed)

These are safe to build next; none changes the data model much.

| Ref | Ask |
| --- | --- |
| PW01 / MT01 | All sections open **collapsed** by default, not expanded. |
| MT06 | Approval certificate shows **date due** and **date finally approved**. |
| R01 / SAD01 | Drop the "next report due" / whole-month "at risk" flags; RAG only against **deadlines**, and any date must be overridable. |
| C03 | **Hover tooltips** on campaign metrics (EMV, projected spend, engagement rate). |
| H03 | "Who's out" shows **senior team only**, and includes out-of-office. |
| C09 / C05 | Remove **sub-campaigns**; rename the misleading "Create a campaign" synopsis title. |

## Larger items by page (need scoping / Alex)

### Platform-wide
- PW03 Definitive list of manual / automatic / mandatory fields + edit rights (**Alex**).
- PW04 Role-based access per named person/team. PW05 Agency & time-limited freelancer access (**decision**).
- PW06 "Too black and white — more colour and visuals." PW07 Influencer given equal weight to organic social.
- PW02 "Ask the Hub" chatbot welcomed (positive) — ties to the Knowledge Engine seam.

### Home
- H01 Ad-hoc **deadline amends** for client-caused delays (so the red list isn't permanent).
- H02 Per-user customisable homepage (choose panels). H04 Client availability / filming days feed into deadlines.
- H05 Campaign snapshot panel (top-line of the Campaigns tab).

### Organic Social
- OS04 (done) also asked: **split calendar per channel**, and a Plannable-style drag-and-drop combined view.
- OS05 Content library / approvals drop. OS07 **Community management** section (flag issues to client, track time & scope).
- OS08 Click through to past-post performance. OS10 UGC creators as clickable faces → content. OS11 Rename "Influencer content" → "Influencer".
- OS12 Top-line ideas hub. OS13 Sourced-content hub (link → auto DM for rights → approved bank). OS14 Annual-leave cover routing. OS15 In-platform content download. OS16 Monthly priorities highlight.

### Campaigns
- C01 Live dates pull from CPS. C02 Top content pulled in visually. C04 Click metric → tracking graph vs target.
- C06 **Mandatory tag on upload** (campaign / BAU / seasonal), block until tagged. C08 Creator breakdown in-page with filters/sort.
- C10 Rename documents (Holding scope, Go-gate, Final SOW, Costs & POs); C11 Costs & POs tab is **broken** (opens nothing).
- C13 Visual creative walkthrough. C14 Mandatory weekly key-headlines log. C15 Above-scope / ad-hoc folder for audit trail.
- C16–C22 Influencer project-management side (Creator IQ links, pulls, sampling, briefs & amends, per-creator journey locked on approval). C23 Closed campaigns keep tracking EMV with monthly growth email. C24 Campaign reports live inside each campaign.

### Creators (influencer)
- C01 Replace with a visual feed of creator faces. C02 Top performers by brand. C03 Sort by EMV/reach/engagement/sentiment/posts.
- C04 Add an approver (Nioxin). C05 UGC-request inbox for inbound creator DMs.

### Reports
- R02 Downloadable list of delivered reports. R03 Reports don't need a top-level tab; one "Monthly report" section.
- R04 Working document vs finalised PDF (client edits after send). R05 Live dashboards: filter to creator/influencer only. R07 Upload monthly Sprout dashboards (snapshot the data).

### My Tasks
- MT02 Managers see their team's tasks and who each sits with. MT04 Versions (v1, v2) with amends. MT05 **Tagging people** in replies/requests → their My Tasks. MT07 Lock approved content (edits need an access request).

### Scope and Delivery
- SAD02 Split team hours / burndown into a client-friendly view (**Alex / Joe**). SAD03 Distinct client vs internal views. SAD04 Flag: live monthly tracking is heavy on team time.

## Notes for engineering

- Several asks map onto tables that already exist: **C06 mandatory upload tag** →
  a `tags`/`kind` column on `content_posts`; **MT05 tagging / MT02 ownership** →
  an assignee relation on `deliverables`/tasks; **OS07 community management** →
  a new account-scoped table + section. Add each with RLS + an isolation test,
  the same as every other table (CLAUDE.md rule 3).
- **R01 / SAD01** are as much about copy and default state as data: compute RAG
  from deadlines, and never present a moving date as a missed one.
- The recurring theme (PW07, Creators tab, OS10–11) is that **influencer needs
  equal billing with organic social** — worth holding in mind for any layout work.
