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
  const access = await requirePage("/campaigns");
  return (
    <HubShell access={access} current={"/campaigns"}>
      <HubPlaceholder
        title={"Campaigns"}
        intro={"Paid and influencer campaigns: budgets, flighting and results in one place."}
        points={["Campaigns by brand with budget and flight dates","Creator and placement line items","Results once CreatorLab is connected"]}
      />
    </HubShell>
  );
}
