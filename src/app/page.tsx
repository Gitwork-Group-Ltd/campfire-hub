import { Suspense } from "react";
import { HomeClient } from "@/components/home-client";
import { HomeStaff } from "@/components/home-staff";
import { HubShell } from "@/components/hub-shell";
import { requirePage } from "@/lib/auth/guard";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  const access = await requirePage("/");
  return (
    <HubShell access={access} current="/">
      {access.kind === "staff" ? <HomeStaff access={access} /> : <HomeClient access={access} />}
    </HubShell>
  );
}

function HomeLoading() {
  return (
    <div className="hub">
      <main className="hub-main">
        <p className="hub-muted">Loading…</p>
      </main>
    </div>
  );
}
