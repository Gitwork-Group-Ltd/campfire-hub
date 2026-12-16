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
  const access = await requirePage("/organic-social");
  return (
    <HubShell access={access} current={"/organic-social"}>
      <HubPlaceholder
        title={"Organic social"}
        intro={"Scheduled and published organic posts by brand, with status and early performance."}
        points={["A calendar of planned and published posts","Per-post status: draft, in approval, scheduled, live","Reach and engagement once the sources are connected"]}
      />
    </HubShell>
  );
}
