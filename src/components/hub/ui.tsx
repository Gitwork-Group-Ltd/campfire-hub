import { AlertTriangle, ArrowRight, CheckCircle2, Info, type LucideIcon, XCircle } from "lucide-react";
import Link from "next/link";
import type { Tone } from "@/lib/demo/data";

/**
 * Hub component library — the one set of building blocks every hub page uses, so
 * buttons, cards, badges and the rest are built once and reused, never
 * hand-rolled per page.
 *
 * Rules:
 *   - Static server components. No data access, no client JS.
 *   - Colour, type and spacing come from the --cf-* tokens only (DESIGN.md);
 *     never a raw hex here or at a call site.
 *   - See the live catalogue at /design-system for every component and variant.
 *
 * Layout:  Stack
 * Type:    PageHeader, Breadcrumb, TextLink, InlineCode, CodeBlock
 * Surface: Card, CardLabel, EmptyState
 * Data:    StatTiles/StatTile, DataTable/rowCells, Meter, BrandBar
 * Status:  StatusBadge, Tag, Chip
 * Action:  Button, Switch
 * Identity: Avatar
 */

/**
 * Vertical rhythm between stacked blocks. `gap` picks the step on the spacing
 * scale: "loose" (default) separates the big blocks of a page; "snug"/"tight"/
 * "xtight" group a heading with its content or rows within a card. Always use
 * this instead of an inline gap, so spacing stays on the one scale.
 */
export function Stack({
  gap = "loose",
  children,
}: {
  gap?: "loose" | "snug" | "tight" | "xtight";
  children: React.ReactNode;
}) {
  const mod = gap === "loose" ? "" : ` is-${gap}`;
  return <div className={`hub-section-gap${mod}`}>{children}</div>;
}

/**
 * The heading that leads a block within a page: the 20px section title, an
 * optional subline, and an optional right-aligned action. Use this instead of a
 * hand-rolled <h2>, so every section aligns and sizes the same.
 */
export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: React.ReactNode;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  const heading = (
    <div>
      <h2 className="hub-section-title">{title}</h2>
      {subtitle ? <p className="hub-subline hub-sectionhead-sub">{subtitle}</p> : null}
    </div>
  );
  if (!action) return heading;
  return (
    <div className="hub-sectionhead">
      {heading}
      <div className="hub-row">{action}</div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="hub-pagehead">
      <div>
        <h1 className="hub-page-title">{title}</h1>
        {subtitle ? <p className="hub-subline hub-sectionhead-sub">{subtitle}</p> : null}
      </div>
      {action ? <div className="hub-row">{action}</div> : null}
    </div>
  );
}

export function StatusBadge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <span className={`hub-badge tone-${tone}`}>
      <span className="hub-badge-dot" aria-hidden="true" />
      {label}
    </span>
  );
}

export function StatTiles({ children }: { children: React.ReactNode }) {
  return <div className="hub-tiles">{children}</div>;
}

export function StatTile({
  label,
  value,
  unit,
  note,
  tone,
}: {
  label: string;
  value: string;
  unit?: string;
  note?: string;
  tone?: Tone;
}) {
  return (
    <div className="hub-card hub-tile">
      <p className="hub-card-label">{label}</p>
      <p className="hub-tile-value">
        {value}
        {unit ? <span className="unit">{unit}</span> : null}
      </p>
      {note ? (
        <p className={`hub-subline hub-subhead${tone ? ` tone-text-${tone}` : ""}`}>
          {note}
        </p>
      ) : null}
    </div>
  );
}

/**
 * StatCard: the blessed headline-figure card. Fixed anatomy — label on top,
 * the figure, then a footer pinned to the bottom — so a row of them lines up
 * whatever each footer holds. Use this for any "big number + context" panel;
 * do not hand-roll a card with inline margins.
 */
export function StatCard({
  label,
  value,
  unit,
  variant,
  foot,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  /** "date" shrinks the figure for short text values so it top-aligns with numeric cards. */
  variant?: "date";
  foot?: React.ReactNode;
}) {
  return (
    <div className="hub-card hub-statcard">
      <p className="hub-card-label">{label}</p>
      <p className={`hub-figure${variant === "date" ? " hub-figure-date" : ""}`}>
        {value}
        {unit ? <span className="unit">{unit}</span> : null}
      </p>
      {foot ? <div className="hub-statcard-foot">{foot}</div> : null}
    </div>
  );
}

/**
 * Build one table row's cells. Variadic (not an array literal) so the cells,
 * which DataTable already keys itself when it renders each <td>, don't trip the
 * react/jsx-key lint rule at the call site.
 */
export function rowCells(...cells: React.ReactNode[]): React.ReactNode[] {
  return cells;
}

export function DataTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <>
      <div className="hub-table-wrap">
        <table className="hub-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* The same rows as cards, for phones: a wide table can't scan sideways on a
          small screen, so each row stacks with its first cell as the heading and the
          rest as labelled fields. CSS swaps between this and the table. */}
      <div className="hub-table-cards">
        {rows.map((row, i) => (
          <div key={i} className="hub-tcard">
            <div className="hub-tcard-title">{row[0]}</div>
            {row.slice(1).map((cell, j) => {
              const label = columns[j + 1];
              return (
                <div key={j} className={`hub-tcard-line${label ? "" : " is-bare"}`}>
                  {label ? <span className="hub-tcard-label">{label}</span> : null}
                  <span className="hub-tcard-value">{cell}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}

export function Meter({ pct, tone = "accent" }: { pct: number; tone?: Tone }) {
  const width = Math.max(0, Math.min(100, pct));
  return (
    <div className="hub-bar" aria-hidden="true">
      <span className={`tone-fill-${tone}`} style={{ width: `${width}%` }} />
    </div>
  );
}

export function BrandBar({ brands, active = "All brands" }: { brands: string[]; active?: string }) {
  return (
    <div className="hub-pills">
      <span className={`hub-pill${active === "All brands" ? " is-active" : ""}`}>All brands</span>
      {brands.map((name) => (
        <span key={name} className={`hub-pill${active === name ? " is-active" : ""}`}>
          <span className="hub-dot" aria-hidden="true" />
          {name}
        </span>
      ))}
    </div>
  );
}

// --- Actions ---------------------------------------------------------------

type ButtonProps = {
  children: React.ReactNode;
  /** solid = primary orange; ghost = outlined. */
  variant?: "solid" | "ghost";
  size?: "md" | "sm";
  /** If given, renders a link styled as a button. */
  href?: string;
  /** With `href`, opens in a new tab (a plain external anchor, not a route). */
  external?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
};

/**
 * The one button. Renders a real <button> by default, or a styled link when
 * `href` is set. Use `variant="solid"` for the primary action on a view, at
 * most one per view.
 */
export function Button({
  children,
  variant = "ghost",
  size = "md",
  href,
  external = false,
  type = "button",
  onClick,
  disabled = false,
}: ButtonProps) {
  const cls = [variant === "solid" ? "hub-btn-solid" : "hub-btn-ghost", size === "sm" ? "hub-btn-sm" : ""]
    .filter(Boolean)
    .join(" ");
  if (href && external) {
    return (
      <a
        href={disabled ? undefined : href}
        className={cls}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={(e) => {
          if (disabled) {
            e.preventDefault();
            return;
          }
          onClick?.();
        }}
      >
        {children}
      </a>
    );
  }
  if (href) {
    return (
      <Link
        href={disabled ? "#" : href}
        className={cls}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={(e) => {
          if (disabled) {
            e.preventDefault();
            return;
          }
          onClick?.();
        }}
      >
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}

/** A visual on/off switch. Presentational: pass `checked`; wire the change where it is used. */
export function Switch({ checked = false, label }: { checked?: boolean; label?: string }) {
  return (
    <span className={`hub-switch${checked ? " is-on" : ""}`} role="img" aria-label={`${label ?? "Toggle"}: ${checked ? "on" : "off"}`}>
      <span className="hub-switch-knob" aria-hidden="true" />
    </span>
  );
}

// --- Surface ---------------------------------------------------------------

/** A padded surface panel. Wrap any grouped content. */
export function Card({ children }: { children: React.ReactNode }) {
  return <div className="hub-card">{children}</div>;
}

/** The small, upper-case label at the top of a card. */
export function CardLabel({ children }: { children: React.ReactNode }) {
  return <p className="hub-card-label">{children}</p>;
}

/**
 * A card header: a title (with optional subline) on the left, an optional node
 * (a status, a badge) on the right. Use inside a Card; `flush` drops the bottom
 * margin when the Card is a gapped Stack that handles the spacing itself.
 */
export function CardHead({
  title,
  sub,
  end,
  size = "md",
  flush = false,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  end?: React.ReactNode;
  /** "lg" bumps the title to 16px for a card that leads with its name. */
  size?: "md" | "lg";
  flush?: boolean;
}) {
  return (
    <div className={`hub-card-head${flush ? " is-flush" : ""}`}>
      <div className="hub-rowmeta">
        <p className="hub-cell-strong" style={size === "lg" ? { fontSize: "16px" } : undefined}>
          {title}
        </p>
        {sub ? <p className="hub-subline">{sub}</p> : null}
      </div>
      {end ?? null}
    </div>
  );
}

/**
 * A list of rows stacked in one bordered panel, divided by hairlines — the one
 * way to show a flat list (invoices, people, approvals). Fill it with RowItem.
 */
export function Rows({ children }: { children: React.ReactNode }) {
  return <div className="hub-rows">{children}</div>;
}

/**
 * One row in a Rows list: an optional leading index, a title and subline on the
 * left, and a right-hand cluster (`end`) for the value, status and actions. One
 * padding, one alignment, so every list across the hub reads on the same plane.
 */
export function RowItem({
  index,
  title,
  sub,
  end,
}: {
  index?: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  end?: React.ReactNode;
}) {
  const main = (
    <div className="hub-rowmeta">
      <p className="hub-cell-strong">{title}</p>
      {sub ? <p className="hub-subline">{sub}</p> : null}
    </div>
  );
  return (
    <div className="hub-split-row">
      {index !== undefined ? (
        <div className="hub-split-row-main">
          <span className="hub-index">{index}</span>
          {main}
        </div>
      ) : (
        main
      )}
      {end ? <div className="hub-split-row-end">{end}</div> : null}
    </div>
  );
}

/**
 * A card that is a link: a title (with optional badge), a line of description,
 * and a call-to-action pinned to the bottom so a row of them aligns. Use for the
 * "open this section" tiles (accounts, developer docs), not a hand-rolled card.
 */
export function LinkCard({
  href,
  title,
  badge,
  cta,
  children,
}: {
  href: string;
  title: React.ReactNode;
  badge?: React.ReactNode;
  cta: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="hub-card hub-account-card hub-linkcard">
      <div className="hub-linkcard-head">
        <p className="hub-cell-strong hub-linkcard-title">{title}</p>
        {badge ?? null}
      </div>
      <p className="hub-subline">{children}</p>
      <span className="hub-link hub-linkcard-cta">{cta}</span>
    </Link>
  );
}

/**
 * A compact, icon-led tile that links to a product. Used for a "jump back in"
 * grid: the icon and label carry it, so the page stays visual and light. Wrap a
 * set in `FeatureTileGrid`.
 */
export function FeatureTile({ href, label, icon: Icon }: { href: string; label: string; icon: LucideIcon }) {
  return (
    <Link href={href} className="hub-feature-tile">
      <span className="hub-feature-tile-icon" aria-hidden="true">
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <span className="hub-feature-tile-name">{label}</span>
      <ArrowRight className="hub-feature-tile-go" size={16} strokeWidth={2} aria-hidden="true" />
    </Link>
  );
}

export function FeatureTileGrid({ children }: { children: React.ReactNode }) {
  return <div className="hub-feature-tiles">{children}</div>;
}

/** Shown when a list or table has nothing in it yet. */
export function EmptyState({ title, note }: { title: string; note?: string }) {
  return (
    <div className="hub-empty">
      <p className="hub-empty-title">{title}</p>
      {note ? <p className="hub-subline">{note}</p> : null}
    </div>
  );
}

// --- Type ------------------------------------------------------------------

/** The pill breadcrumb at the top of a drilled-in view. */
export function Breadcrumb({ href, children }: { href?: string; children: React.ReactNode }) {
  if (href) {
    return (
      <Link href={href} className="hub-breadcrumb">
        {children}
      </Link>
    );
  }
  return <span className="hub-breadcrumb">{children}</span>;
}

/** An inline text link in body copy. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="hub-link">
      {children}
    </Link>
  );
}

export function InlineCode({ children }: { children: React.ReactNode }) {
  return <code className="hub-inline-code">{children}</code>;
}

export function CodeBlock({ children }: { children: React.ReactNode }) {
  return <pre className="hub-code">{children}</pre>;
}

// --- Status / identity -----------------------------------------------------

/** A quiet, neutral label. For a status with a colour, use StatusBadge. */
export function Tag({ children }: { children: React.ReactNode }) {
  return <span className="hub-tag">{children}</span>;
}

/** A rounded filter/category chip. */
export function Chip({ children, active = false }: { children: React.ReactNode; active?: boolean }) {
  return <span className={`hub-chip${active ? " is-active" : ""}`}>{children}</span>;
}

/** A round initials avatar. */
export function Avatar({ initials }: { initials: string }) {
  return (
    <span className="hub-avatar" aria-hidden="true">
      {initials}
    </span>
  );
}

// --- Forms -----------------------------------------------------------------

/**
 * A labelled form control. Wrap an Input, Textarea or Select; the label links by
 * nesting. Supports an "Optional" marker, a live character counter, and an
 * inline error (announced via role="alert"). Pass `error` to show the error in
 * place of the hint and set the field into its invalid state; set aria-invalid
 * on the control itself to match.
 */
export function Field({
  label,
  hint,
  error,
  optional,
  count,
  children,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  optional?: boolean;
  /** Live character counter, e.g. { value: name.length, max: 50 }. */
  count?: { value: number; max: number };
  children: React.ReactNode;
}) {
  const over = count ? count.value > count.max : false;
  return (
    <label className={`hub-field${error ? " is-invalid" : ""}`}>
      <span className="hub-field-top">
        <span className="hub-field-label">
          {label}
          {optional ? <span className="hub-field-optional">Optional</span> : null}
        </span>
        {count ? (
          <span className={`hub-field-count${over ? " is-over" : ""}`}>
            {count.value}/{count.max}
          </span>
        ) : null}
      </span>
      {children}
      {error ? (
        <span className="hub-field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="hub-field-hint">{hint}</span>
      ) : null}
    </label>
  );
}

export function Input({ className, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={["hub-input", className].filter(Boolean).join(" ")} {...rest} />;
}

export function Textarea({ className, rows = 4, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={["hub-input", className].filter(Boolean).join(" ")} rows={rows} {...rest} />;
}

export function Select({ className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={["hub-select", className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </select>
  );
}

// --- Feedback --------------------------------------------------------------

const ALERT_ICON = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
} as const;

export type AlertTone = keyof typeof ALERT_ICON;

/** A banner callout. Use sparingly, for something the reader must notice. */
export function Alert({ tone = "info", title, children }: { tone?: AlertTone; title?: string; children?: React.ReactNode }) {
  const Icon = ALERT_ICON[tone];
  return (
    <div className={`hub-alert hub-alert-${tone}`} role="status">
      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
      <div>
        {title ? <p className="hub-alert-title">{title}</p> : null}
        {children ? <div className="hub-alert-body">{children}</div> : null}
      </div>
    </div>
  );
}

// --- Figures & charts ------------------------------------------------------

/**
 * A big, figure-led number for the top of a dashboard. The hero stat, with an
 * optional unit, a percent chip and a sub-line. Lead with these instead of a
 * table when the story is a few key numbers.
 */
export function Figure({
  label,
  value,
  unit,
  pct,
  note,
  tone = "accent",
}: {
  label: string;
  value: string;
  unit?: string;
  pct?: number;
  note?: string;
  tone?: Tone;
}) {
  return (
    <div className="hub-figblock">
      <p className="hub-card-label">{label}</p>
      <p className={`hub-figure tone-text-${tone}`}>
        {value}
        {unit ? <span className="unit">{unit}</span> : null}
        {pct !== undefined ? <span className="hub-figure-pct">{pct}%</span> : null}
      </p>
      {note ? <p className="hub-subline">{note}</p> : null}
    </div>
  );
}

export type BarSegment = { value: number; tone: Tone; label: string };

/**
 * A single stacked progress bar with a legend, for "x of y" splits (confirmed
 * vs pending, spent vs budget). An optional marker shows where a target sits.
 * One clear bar reads faster than a table of the same numbers.
 */
export function StackedBar({ segments, markerPct, caption }: { segments: BarSegment[]; markerPct?: number; caption?: string }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  return (
    <div className="hub-stacked">
      <div className="hub-stacked-track">
        {segments.map((s) => (
          <span
            key={s.label}
            className={`tone-fill-${s.tone}`}
            style={{ width: `${(s.value / total) * 100}%` }}
          />
        ))}
        {markerPct !== undefined ? (
          <span className="hub-stacked-marker" style={{ left: `${Math.max(0, Math.min(100, markerPct))}%` }} aria-hidden="true" />
        ) : null}
      </div>
      <div className="hub-stacked-legend">
        {segments.map((s) => (
          <span key={s.label} className="hub-legend-item">
            <span className={`hub-legend-dot tone-fill-${s.tone}`} aria-hidden="true" />
            {s.label}
          </span>
        ))}
      </div>
      {caption ? <p className="hub-subline">{caption}</p> : null}
    </div>
  );
}

export type TimelineStep = { label: string; state: string; tone: Tone; active?: boolean };

/** A horizontal strip of periods (months, stages), one highlighted. Scrolls on small screens. */
export function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <div className="hub-timeline">
      {steps.map((s) => (
        <div key={s.label} className={`hub-timeline-step${s.active ? " is-active" : ""}`}>
          <span className="hub-timeline-label">{s.label}</span>
          <span className={`hub-timeline-state tone-text-${s.tone}`}>
            <span className={`hub-dot tone-fill-${s.tone}`} aria-hidden="true" />
            {s.state}
          </span>
        </div>
      ))}
    </div>
  );
}

// --- Page scaffolding ------------------------------------------------------

/**
 * The big page title the whole hub leads with: an eyebrow tag, the serif title
 * with its bracket motif, and optional right-aligned actions (a toggle, a
 * button). Use this once at the top of a page, not PageHeader.
 */
export function HeroHeader({
  eyebrow,
  title,
  actions,
}: {
  eyebrow?: string;
  title: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="hub-herohead">
      <div>
        {eyebrow ? <span className="hub-breadcrumb">{eyebrow}</span> : null}
        <h1 className="hub-hero-title-wrap">
          <span className="hub-hero-bracket hub-hero-bracket-l" aria-hidden="true" />
          <span className="hub-hero-title">{title}</span>
          <span className="hub-hero-bracket hub-hero-bracket-r" aria-hidden="true" />
        </h1>
      </div>
      {actions ? <div className="hub-hero-actions">{actions}</div> : null}
    </div>
  );
}

/** A quiet, full-width note under a page title. For a rule or a "who sees this". */
export function InfoBanner({ children }: { children: React.ReactNode }) {
  return <div className="hub-note">{children}</div>;
}

export type FilterChip = { label: string; count?: number; active?: boolean };

/** A row of filter chips with counts, one active. Presentational in the demo. */
export function FilterChips({ items }: { items: FilterChip[] }) {
  return (
    <div className="hub-chiprow">
      {items.map((i) => (
        <span key={i.label} className={`hub-fchip${i.active ? " is-active" : ""}`}>
          {i.label}
          {i.count !== undefined ? <span className="hub-fchip-count">{i.count}</span> : null}
        </span>
      ))}
    </div>
  );
}

/** A person as a card: avatar, name, role, an optional sub-line and actions. */
export function PersonCard({
  initials,
  name,
  role,
  note,
  badge,
  actions,
}: {
  initials: string;
  name: string;
  role: string;
  note?: React.ReactNode;
  badge?: React.ReactNode;
  /** A row of actions pinned to the foot of the card (e.g. ghost Buttons). */
  actions?: React.ReactNode;
}) {
  return (
    <div className="hub-card hub-person">
      <div className="hub-person-head">
        <Avatar initials={initials} />
        <div className="hub-rowmeta">
          <p className="hub-cell-strong">{name}</p>
          <p className="hub-subline">{role}</p>
        </div>
        {badge ? <div className="hub-person-badge">{badge}</div> : null}
      </div>
      {note ? <p className="hub-subline">{note}</p> : null}
      {actions ? <div className="hub-card-actions">{actions}</div> : null}
    </div>
  );
}

/** The page footer. One line, three parts. Rendered once in the hub layout. */
export function Footer({ demoMode = false }: { demoMode?: boolean }) {
  return (
    <footer className={`hub-footer${demoMode ? " is-demo" : ""}`}>
      <span>Campfire Hub · Demo</span>
      <span>Confidential</span>
      <span>Data stored in London, UK · Every figure shows its source and when it was last updated.</span>
    </footer>
  );
}

/**
 * The instant placeholder shown while a page's data loads. It is what the CDN
 * serves first (the prerendered shell), so navigation paints a page-shaped
 * skeleton at once instead of a blank "Loading…" line.
 */
export function PageSkeleton() {
  return (
    <div className="hub-section-gap" aria-hidden="true">
      <span className="hub-sk hub-sk-eyebrow" />
      <span className="hub-sk hub-sk-title" />
      <span className="hub-sk hub-sk-bar" />
      <div className="hub-figrow">
        <span className="hub-sk hub-sk-tile" />
        <span className="hub-sk hub-sk-tile" />
        <span className="hub-sk hub-sk-tile" />
        <span className="hub-sk hub-sk-tile" />
      </div>
      <span className="hub-sk hub-sk-block" />
    </div>
  );
}

/** Make initials from a name. */
export function initialsOf(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  return (parts.length >= 2 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase();
}

/** The standard red/amber/green tone for a 0–100 progress figure. */
export function brandMeterTone(pct: number): Tone {
  return pct >= 70 ? "ok" : pct >= 40 ? "warn" : "bad";
}
