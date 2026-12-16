import { Suspense } from "react";
import { HubPlaceholder } from "@/components/hub-placeholder";
import { HubShell } from "@/components/hub-shell";
import { requirePage } from "@/lib/auth/guard";

export default function Page() {
  return (
    <Suspense fallback={<div className="hub"><main className="hub-main"><p className="hub-muted">Loading…</p></main></div>}>
      <Section />
    </Suspense>
  );
}

async function Section() {
  const access = await requirePage("/work");
  return (
    <HubShell access={access} current={"/work"}>
      <HubPlaceholder
        title={"Work"}
        intro={"Every live deliverable across all brands: what's in progress, who owns it, and when it's due."}
        points={["Deliverables grouped by brand and stage","Owner, due date and status at a glance","Filters for overdue, due this week and blocked"]}
      />
    </HubShell>
  );
}
