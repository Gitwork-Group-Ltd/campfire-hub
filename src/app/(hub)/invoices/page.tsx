import { Suspense } from "react";
import {
  BrandBar,
  Figure,
  HeroHeader,
  StatusBadge,
  Button,
} from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { BRANDS, INVOICES, brandName } from "@/lib/demo/data";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  await requirePage("/invoices");
  const outstanding = INVOICES.filter((i) => i.status.tone !== "ok").length;
  const overdue = INVOICES.filter((i) => i.status.tone === "bad").length;

  return (
    <div className="hub-section-gap">
      <HeroHeader
        eyebrow="Invoices · FY27"
        title="Invoices"
        actions={<Button variant="ghost">Export</Button>}
      />

      <p className="hub-note">
        Retainers and campaign fees per brand. Clients only see this where the
        Invoices feature is switched on for their account.
      </p>

      <BrandBar brands={BRANDS.map((b) => b.name)} />

      <div className="hub-figrow">
        <Figure label="Outstanding" value="£30,250" note={`${outstanding} invoices`} tone="warn" />
        <Figure label="Overdue" value="£6,000" note={`${overdue} invoice`} tone="bad" />
        <Figure label="Paid · last 30 days" value="£16,500" note="On time" tone="ok" />
        <Figure label="Avg days to pay" value="11" note="Last 90 days" />
      </div>

      <div className="hub-rows">
        {INVOICES.map((i) => (
          <div key={i.number} className="hub-split-row">
            <div>
              <p className="hub-cell-strong" style={{ margin: 0 }}>{i.number}</p>
              <p className="hub-subline" style={{ margin: "2px 0 0" }}>
                {brandName(i.brand)} · {i.period} · {i.due}
              </p>
            </div>
            <div className="hub-row" style={{ gap: "var(--cf-space-4)", alignItems: "center" }}>
              <span className="hub-figure-sm" style={{ fontSize: "20px" }}>{i.amount}</span>
              <StatusBadge label={i.status.label} tone={i.status.tone} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Loading() {
  return <p className="hub-muted">Loading…</p>;
}
