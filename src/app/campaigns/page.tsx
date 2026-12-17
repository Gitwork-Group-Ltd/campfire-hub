import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { BrandBar, DataTable, Meter, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, CAMPAIGNS, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/campaigns");
  const live = CAMPAIGNS.filter((c) => c.status.label === "Live").length;

  return (
    <HubShell access={access} current="/campaigns">
      <div className="hub-section-gap">
        <PageHeader
          title="Campaigns"
          subtitle="Every brief in flight, with pacing against the agreed deliverables."
          action={<span className="hub-btn-ghost">New campaign</span>}
        />

        <StatTiles>
          <StatTile label="Live campaigns" value={String(live)} note="Across 5 brands" tone="ok" />
          <StatTile label="In build" value="1" note="Bold Lip Drop" tone="warn" />
          <StatTile label="Planned" value="1" note="Starts January" />
          <StatTile label="Avg pacing" value="48" unit="%" note="Weighted by deliverables" />
        </StatTiles>

        <BrandBar brands={BRANDS.map((b) => b.name)} />

        <DataTable
          columns={["Campaign", "Brand", "Window", "Deliverables", "Pacing", "Status"]}
          rows={CAMPAIGNS.map((c) => rowCells(
            <span className="hub-cell-strong">{c.name}</span>,
            brandName(c.brand),
            <span className="hub-cell-sub">{c.window}</span>,
            <span className="hub-cell-sub">{c.deliverables}</span>,
            <span className="hub-meter-cell">
              <Meter pct={c.pacing} />
              <span className="val">{c.pacing}%</span>
            </span>,
            <StatusBadge label={c.status.label} tone={c.status.tone} />,
          ))}
        />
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
