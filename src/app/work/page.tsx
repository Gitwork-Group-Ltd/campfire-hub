import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { BrandBar, DataTable, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, DELIVERABLES, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/work");
  const overdue = DELIVERABLES.filter((d) => d.status.tone === "bad").length;
  const inReview = DELIVERABLES.filter((d) => d.status.label === "In review").length;
  const delivered = DELIVERABLES.filter((d) => d.status.tone === "accent").length;

  return (
    <HubShell access={access} current="/work">
      <div className="hub-section-gap">
        <PageHeader
          title="Work"
          subtitle="Every live deliverable across all brands: what's in progress, who owns it, and when it's due."
          action={<span className="hub-btn-ghost">New deliverable</span>}
        />

        <StatTiles>
          <StatTile label="Overdue" value={String(overdue)} note="Needs attention today" tone="bad" />
          <StatTile label="In review" value={String(inReview)} note="Waiting on sign-off" tone="warn" />
          <StatTile label="Due this week" value="4" note="Across 4 brands" />
          <StatTile label="Delivered in Dec" value={String(delivered + 11)} note="+3 vs last month" tone="ok" />
        </StatTiles>

        <BrandBar brands={BRANDS.map((b) => b.name)} />

        <DataTable
          columns={["Deliverable", "Brand", "Owner", "Channel", "Stage", "Due", "Status"]}
          rows={DELIVERABLES.map((d) => rowCells(
            <span className="hub-cell-strong">{d.title}</span>,
            brandName(d.brand),
            d.owner,
            <span className="hub-cell-sub">{d.channel}</span>,
            <span className="hub-cell-sub">{d.stage}</span>,
            <span className="hub-cell-sub">{d.due}</span>,
            <StatusBadge label={d.status.label} tone={d.status.tone} />,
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
