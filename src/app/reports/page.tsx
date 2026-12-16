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
  const access = await requirePage("/reports");
  return (
    <HubShell access={access} current={"/reports"}>
      <HubPlaceholder
        title={"Reports"}
        intro={"Monthly performance reports and the numbers behind them."}
        points={["The current month's report and past months","The metrics each report is built from","Export and share once sign-off lands"]}
      />
    </HubShell>
  );
}
