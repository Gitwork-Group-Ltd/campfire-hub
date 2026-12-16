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
  const access = await requirePage("/approvers");
  return (
    <HubShell access={access} current={"/approvers"}>
      <HubPlaceholder
        title={"Approvers"}
        intro={"Who signs off what, and where approvals are waiting."}
        points={["Approval chains per brand and deliverable type","What's waiting, and on whom","A full history of decisions"]}
      />
    </HubShell>
  );
}
