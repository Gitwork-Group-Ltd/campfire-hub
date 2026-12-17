import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { REPORTS } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/reports");

  return (
    <HubShell access={access} current="/reports">
      <div className="hub-section-gap">
        <PageHeader
          title="Reports"
          subtitle="Monthly performance across brands, pulled from CreatorLab. Reach, engagement and the month-on-month move."
          action={<span className="hub-btn-ghost">Export deck</span>}
        />

        <div>
          <p className="hub-card-label" style={{ marginBottom: "var(--cf-space-4)" }}>
            Latest — November 2026, all brands
          </p>
          <StatTiles>
            <StatTile label="Total reach" value="4.8M" note="+12% vs October" tone="ok" />
            <StatTile label="Engagements" value="312k" note="+8% vs October" tone="ok" />
            <StatTile label="Engagement rate" value="4.1" unit="%" note="+0.3pt" tone="ok" />
            <StatTile label="Creator posts" value="146" note="Across 6 brands" />
          </StatTiles>
        </div>

        <div>
          <p className="hub-card-label" style={{ marginBottom: "var(--cf-space-4)" }}>
            All reports
          </p>
          <DataTable
            columns={["Period", "Brand", "Reach", "Engagements", "MoM", "Status"]}
            rows={REPORTS.map((r) => rowCells(
              <span className="hub-cell-strong">{r.period}</span>,
              r.brand,
              <span className="hub-cell-sub">{r.reach}</span>,
              <span className="hub-cell-sub">{r.engagement}</span>,
              <span className={`tone-text-${r.deltaTone}`} style={{ fontWeight: 600 }}>
                {r.delta}
              </span>,
              <StatusBadge label={r.status.label} tone={r.status.tone} />,
            ))}
          />
        </div>
      </div>
    </HubShell>
  );
}

function Loading() {
  return (
    <div className="hub">
      <main className="hub-main">
        <p className="hub-muted">Loading…</p>
      </main>
    </div>
  );
}
