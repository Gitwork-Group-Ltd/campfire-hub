import type { Tone } from "@/lib/demo/data";

/**
 * Presentational building blocks for the hub's dark section pages: page header,
 * status badges, stat tiles, a simple data table, brand filter and a meter.
 * Static server components — no data access, no client JS. The colours come
 * from the --cf-* tokens only.
 */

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
