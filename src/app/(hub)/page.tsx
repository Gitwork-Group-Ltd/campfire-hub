import { Suspense } from "react";
import { HomeClient } from "@/components/home-client";
import { HomeStaff } from "@/components/home-staff";
import { PageSkeleton } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  const access = await requirePage("/");
  return access.kind === "staff" ? <HomeStaff access={access} /> : <HomeClient access={access} />;
}
