import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { APPROVALS, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/approvers");
  const waiting = APPROVALS.filter((a) => a.status.label === "Waiting").length;
  const changes = APPROVALS.filter((a) => a.status.tone === "bad").length;
  const approved = APPROVALS.filter((a) => a.status.label === "Approved").length;

  return (
    <HubShell access={access} current="/approvers">
      <div className="hub-section-gap">
        <PageHeader
          title="Approvers"
          subtitle="Everything with a client right now, who it's waiting on, and how long it's been sitting there."
        />

        <StatTiles>
          <StatTile label="Waiting on clients" value={String(waiting)} note="Oldest: 5h" tone="warn" />
          <StatTile label="Changes requested" value={String(changes)} note="Back with the team" tone="bad" />
          <StatTile label="Approved (48h)" value={String(approved)} note="Ready to publish" tone="ok" />
          <StatTile label="Avg turnaround" value="6.4" unit="h" note="Last 30 days" />
        </StatTiles>

        <DataTable
          columns={["Item", "Brand", "Type", "Submitted", "Waiting on", "Status"]}
          rows={APPROVALS.map((a) => rowCells(
            <span className="hub-cell-strong">{a.item}</span>,
            brandName(a.brand),
            <span className="hub-cell-sub">{a.type}</span>,
            <span className="hub-cell-sub">{a.submitted}</span>,
            <span className="hub-cell-sub">{a.waitingOn}</span>,
            <StatusBadge label={a.status.label} tone={a.status.tone} />,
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
