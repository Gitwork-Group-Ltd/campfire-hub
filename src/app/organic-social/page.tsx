import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { BrandBar, DataTable, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, POSTS, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/organic-social");
  const needsApproval = POSTS.filter((p) => p.status.label === "Needs approval").length;

  return (
    <HubShell access={access} current="/organic-social">
      <div className="hub-section-gap">
        <PageHeader
          title="Organic social"
          subtitle="The content calendar across every brand: what's scheduled, what's drafted, and what's waiting on a client."
          action={<span className="hub-btn-ghost">Schedule post</span>}
        />

        <StatTiles>
          <StatTile label="Scheduled (7 days)" value={String(POSTS.length)} note="Across 6 brands" />
          <StatTile label="Needs approval" value={String(needsApproval)} note="With clients now" tone="warn" />
          <StatTile label="Published (Dec)" value="38" note="+9 vs November" tone="ok" />
          <StatTile label="Avg engagement" value="4.1" unit="%" note="+0.4pt month on month" tone="ok" />
        </StatTiles>

        <BrandBar brands={BRANDS.map((b) => b.name)} />

        <DataTable
          columns={["When", "Brand", "Platform", "Caption", "Status"]}
          rows={POSTS.map((p) => rowCells(
            <span className="hub-cell-strong">{p.when}</span>,
            brandName(p.brand),
            <span className="hub-cell-sub">{p.platform}</span>,
            <span className="hub-cell-sub">{p.caption}</span>,
            <StatusBadge label={p.status.label} tone={p.status.tone} />,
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
