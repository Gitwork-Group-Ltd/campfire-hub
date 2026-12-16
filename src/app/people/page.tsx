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
  const access = await requirePage("/people");
  return (
    <HubShell access={access} current={"/people"}>
      <HubPlaceholder
        title={"People"}
        intro={"The people who can open this hub, and what they can see."}
        points={["Client contacts and their roles","Staff assigned to each brand","Invites and access, archived not deleted"]}
      />
    </HubShell>
  );
}
