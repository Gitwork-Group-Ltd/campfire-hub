import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, Meter, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { TEAM } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/team");
  const sold = TEAM.reduce((a, m) => a + m.sold, 0);
  const delivered = TEAM.reduce((a, m) => a + m.delivered, 0);
  const confirmed = TEAM.filter((m) => m.confirmed).length;

  return (
    <HubShell access={access} current="/team">
      <div className="hub-section-gap">
        <PageHeader
          title="Team"
          subtitle="Who's on the brands this month, and how their time is tracking against what was sold."
        />

        <StatTiles>
          <StatTile label="People on delivery" value={String(TEAM.length)} note="Across 6 brands" />
          <StatTile label="Days sold" value={sold.toFixed(0)} note="December" />
          <StatTile label="Delivered" value={`${Math.round((delivered / sold) * 100)}`} unit="%" note="Confirmed so far" tone="ok" />
          <StatTile label="Timesheets in" value={`${confirmed}/${TEAM.length}`} note="2 still to confirm" tone="warn" />
        </StatTiles>

        <DataTable
          columns={["Name", "Role", "Days sold", "Delivered", "Utilisation", "Timesheet"]}
          rows={TEAM.map((m) => {
            const p = Math.round((m.delivered / m.sold) * 100);
            const tone = p >= 70 ? "ok" : p >= 45 ? "warn" : "bad";
            return rowCells(
              <span className="hub-cell-strong">{m.name}</span>,
              <span className="hub-cell-sub">{m.role}</span>,
              <span className="hub-cell-sub">{m.sold.toFixed(1)}</span>,
              <span className="hub-cell-sub">{m.delivered.toFixed(1)}</span>,
              <span className="hub-meter-cell">
                <Meter pct={p} tone={tone} />
                <span className="val">{p}%</span>
              </span>,
              <StatusBadge
                label={m.confirmed ? "Confirmed" : "Pending"}
                tone={m.confirmed ? "ok" : "warn"}
              />,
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
