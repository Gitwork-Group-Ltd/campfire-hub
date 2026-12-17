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

/** Vertical rhythm between the blocks of a section page. */
export function Stack({ children }: { children: React.ReactNode }) {
  return <div className="hub-section-gap">{children}</div>;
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
        <h1 className="hub-page-title" style={{ margin: 0 }}>
          {title}
        </h1>
        {subtitle ? (
          <p className="hub-subline" style={{ marginTop: "var(--cf-space-2)", maxWidth: "70ch" }}>
            {subtitle}
          </p>
        ) : null}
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
        <p className={`hub-subline${tone ? ` tone-text-${tone}` : ""}`} style={{ marginTop: "var(--cf-space-2)" }}>
          {note}
        </p>
      ) : null}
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
  type?: "button" | "submit";
};

/**
 * The one button. Renders a real <button> by default, or a styled link when
 * `href` is set. Use `variant="solid"` for the primary action on a view, at
 * most one per view.
 */
export function Button({ children, variant = "ghost", size = "md", href, type = "button" }: ButtonProps) {
  const cls = [variant === "solid" ? "hub-btn-solid" : "hub-btn-ghost", size === "sm" ? "hub-btn-sm" : ""]
    .filter(Boolean)
    .join(" ");
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls}>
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
