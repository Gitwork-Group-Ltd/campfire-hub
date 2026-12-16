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
  const access = await requirePage("/scope");
  return (
    <HubShell access={access} current={"/scope"}>
      <HubPlaceholder
        title={"Scope & delivery"}
        intro={"Retainer scope against what's been delivered: days sold, days used and burn by brand."}
        points={["Days sold vs days delivered per brand","Burn rate and projected overage","A link from each line to the work behind it"]}
      />
    </HubShell>
  );
}
