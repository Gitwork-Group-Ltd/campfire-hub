import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, Meter, PageHeader, StatTile, StatTiles, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { SCOPE, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/scope");
  const sold = SCOPE.reduce((a, r) => a + r.sold, 0);
  const delivered = SCOPE.reduce((a, r) => a + r.delivered, 0);
  const pct = Math.round((delivered / sold) * 100);

  return (
    <HubShell access={access} current="/scope">
      <div className="hub-section-gap">
        <PageHeader
          title="Scope & delivery"
          subtitle="Days sold against days delivered this month, per brand. The quick read on whether we're on, under, or over servicing."
        />

        <StatTiles>
          <StatTile label="Days sold" value={sold.toFixed(1)} note="December retainer" />
          <StatTile label="Days delivered" value={delivered.toFixed(1)} note="Confirmed timesheets" tone="ok" />
          <StatTile label="Delivered" value={String(pct)} unit="%" note="Weighted across brands" />
          <StatTile label="At-risk brands" value="2" note="Vera Wilde, Nórr" tone="warn" />
        </StatTiles>

        <DataTable
          columns={["Brand", "Days sold", "Delivered", "Progress"]}
          rows={SCOPE.map((r) => {
            const p = Math.round((r.delivered / r.sold) * 100);
            const tone = p >= 70 ? "ok" : p >= 40 ? "warn" : "bad";
            return rowCells(
              <span className="hub-cell-strong">{brandName(r.brand)}</span>,
              <span className="hub-cell-sub">{r.sold.toFixed(1)}</span>,
              <span className="hub-cell-sub">{r.delivered.toFixed(1)}</span>,
              <span className="hub-meter-cell">
                <Meter pct={p} tone={tone} />
                <span className="val">{p}%</span>
              </span>,
            );
          })}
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
