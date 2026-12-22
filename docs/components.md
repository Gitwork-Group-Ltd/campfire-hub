# Components

The one blessed set. Build every Hub page from these. If something here covers
what you need, use it; do not hand-roll markup or add inline `style` spacing.
Missing a pattern? Add it to the library (`src/components/hub/ui.tsx` for
server-safe, `ui-client.tsx` for anything stateful) with token-based CSS in
`src/app/globals.css`, then use it.

- **Live reference:** `/design-system` in the running app.
- **Import:** `@/components/hub/ui` (server) and `@/components/hub/ui-client` (client).
- **Tokens, not values:** colour/spacing/radius/motion come from `--cf-*`. Never a raw hex, never a pixel margin.

## Layout & page

| Component | Use it for |
| --- | --- |
| `Stack` | The vertical rhythm wrapper. `gap`: `loose` (default, between a page's big blocks), `snug`, `tight`, `xtight` (a heading and its content, rows in a card). Never set an inline gap. |
| `PageHeader` | The page title row, with an optional single `action`. |
| `SectionHeader` | The one 20px heading **within** a page. Props: `title`, `subtitle`, `action`. Use this, never a hand-rolled `<h2>`. |
| `Breadcrumb` | The small "SECTION · CONTEXT" line above a title. |
| `HeroHeader` | The large serif headline block on a dashboard. |
| `Footer` | The confidential footer (already in the hub layout). |
| `PageSkeleton` | Suspense fallback while a page's auth/data loads. |
| `EmptyState` | A list or table with nothing in it yet. |

A section within a page is `Stack gap="tight"` → `SectionHeader` → its content.

Grid helpers (CSS classes): `hub-grid` + `hub-grid-3` / `hub-grid-hero`. Gap and
columns are fixed; do not set your own grid gaps.

## Surfaces

| Component | Use it for |
| --- | --- |
| `Card` + `CardLabel` | The one card primitive. A flex column; white surface, soft shadow. |
| `CardHead` | A card's header: `title` (+ `sub`) on the left, `end` on the right. `size="lg"` for a name-led card; `flush` when the `Card` is a gapped `Stack`. |
| `StatCard` | A headline figure: **label → figure → footer pinned to the bottom**. A row of them lines up on one plane. Pass `variant="date"` for short text values; `foot` for the meter/chip/link. Do not build a figure card by hand. |
| `StatTiles` + `StatTile` | A compact row of small labelled stats with a tone. |
| `LinkCard` | An "open this" tile: `title` (+ `badge`), a line of copy, and a `cta` pinned to the bottom so a row of them aligns. For accounts, developer docs, etc. |
| `FeatureTile` + `FeatureTileGrid` | An icon-led "jump back in" tile: an accent-tinted `icon`, a `label`, linking to `href`. Use a `FeatureTileGrid` for the set. Keeps a landing grid visual and light; icons come from `feature-icons.ts`. |
| `Figure` | A large standalone figure block. |

## Data

| Component | Use it for |
| --- | --- |
| `DataTable` + `rowCells` | Every **columnar** table. One style; `rowCells(...)` builds a row's cells. Reflows to one card per row on phones (first cell as the heading), so no table runs off the side. |
| `Rows` + `RowItem` | Every **flat list** (invoices, people, approvals). `RowItem` takes `title`, `sub`, an optional leading `index`, and a right-hand `end` cluster. One padding and alignment everywhere. |
| `Meter` | A single horizontal progress bar. A meter sitting in a `RowItem` `end` uses `hub-meter-cell is-row`. |
| `StackedBar` | A multi-segment bar with an optional marker. |
| `Timeline` | A horizontal step/stage track. |
| `BrandBar` / `FilterChips` | A row of brand pills / filter chips, **display only**. |
| `BrandFilter` | An **interactive** filter-chip row (client, controlled): `options` (`{ value, label, count? }`), `active`, `onChange`, `label`. Buttons with `aria-pressed`; counts show when given. Use it to slice a list in place, as Work, Campaigns, Community, Creators and the social calendar do. |

## Forms

| Component | Use it for |
| --- | --- |
| `Field` | The labelled wrapper. Props: `hint`, `optional`, `count={{value,max}}`, `error`. Shows the counter and an inline error (via `role="alert"`), and sets the invalid state. |
| `Input` / `Textarea` / `Select` | The controls. They spread native props, so pass `maxLength`, `required`, `aria-invalid`, `onBlur`. |
| `Switch` | A boolean toggle. |
| `Button` | Actions. `variant="solid"` for the one primary per view; `ghost` otherwise. `size="sm"` for dense rows. |

**Validation pattern.** Validate on blur and on submit (not every keystroke).
Show the error in the `Field`, cap length with `maxLength`, and keep the *same*
rules on the server action — a POST can arrive without the form. Put the shared
rules next to the feature, e.g. `src/lib/clients/validation.ts`, and import them
in both the form and the action.

## Overlays & feedback (client)

| Component | Use it for |
| --- | --- |
| `Modal` | A focused task or form. White, scrollable, animates in. Close on Escape/overlay. |
| `Tabs` / `Segmented` | In-page switching. |
| `ToastProvider` + `useToast` | Transient success/error messages after an action. |
| `Alert` | An inline message block. Tones: `info`, `success`, `warning`, `danger`. |
| `StatusBadge` | A coloured status dot + label. Tones from `Tone`. |
| `Tag` / `Chip` | A quiet label / a rounded filter chip. |

## Identity & text

`Avatar`, `TextLink`, `InlineCode`, `CodeBlock`, `PersonCard`, `InfoBanner`.

## Icons

`lucide-react` only. Import the named icon; never hand-draw an SVG path. Nav
icons are mapped in `hub-chrome.tsx` — add the route's icon there.

## Accessibility

`hub-sr-only` hides text visually but keeps it for screen readers. Use it to name
something the eye gets from colour or layout alone, e.g. a status shown only as a
coloured bar. Don't use it to hide real content.

## Motion

Use the tokens and utility classes, never ad-hoc durations:

- Tokens: `--cf-motion-fast` (140ms), `--cf-motion` (200ms), `--cf-motion-slow`
  (320ms); eases `--cf-ease`, `--cf-ease-out`.
- Entrances: `cf-animate-fade`, `cf-animate-pop`, `cf-animate-rise`.
- `prefers-reduced-motion` is handled globally; you don't need to guard per use.
