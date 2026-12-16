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
  const access = await requirePage("/team");
  return (
    <HubShell access={access} current={"/team"}>
      <HubPlaceholder
        title={"Team"}
        intro={"Capacity and confirmed days for the retainer team this month."}
        points={["Confirmed vs sold days per person","Who's over or under capacity","Source timesheets and their confirmation state"]}
      />
    </HubShell>
  );
}
