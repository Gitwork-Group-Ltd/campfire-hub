import { Suspense } from "react";
import { HubShell } from "@/components/hub-shell";
import { DataTable, PageHeader, StatTile, StatTiles, StatusBadge, rowCells } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { INVOICES, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/invoices");
  const outstanding = INVOICES.filter((i) => i.status.tone !== "ok").length;
  const overdue = INVOICES.filter((i) => i.status.tone === "bad").length;

  return (
    <HubShell access={access} current="/invoices">
      <div className="hub-section-gap">
        <PageHeader
          title="Invoices"
          subtitle="Retainers and campaign fees per brand. Clients only see this where the Invoices feature is switched on for their account."
          action={<span className="hub-btn-ghost">Export</span>}
        />

        <StatTiles>
          <StatTile label="Outstanding" value="£30,250" note={`${outstanding} invoices`} tone="warn" />
          <StatTile label="Overdue" value="£6,000" note={`${overdue} invoice`} tone="bad" />
          <StatTile label="Paid (30 days)" value="£16,500" note="On time" tone="ok" />
          <StatTile label="Avg days to pay" value="11" note="Last 90 days" />
        </StatTiles>

        <DataTable
          columns={["Invoice", "Brand", "For", "Amount", "Due", "Status"]}
          rows={INVOICES.map((i) => rowCells(
            <span className="hub-cell-strong">{i.number}</span>,
            brandName(i.brand),
            <span className="hub-cell-sub">{i.period}</span>,
            <span className="hub-cell-strong">{i.amount}</span>,
            <span className="hub-cell-sub">{i.due}</span>,
            <StatusBadge label={i.status.label} tone={i.status.tone} />,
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
