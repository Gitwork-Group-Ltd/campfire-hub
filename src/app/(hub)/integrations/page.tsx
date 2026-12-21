import { Suspense } from "react";
import { PageSkeleton } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { loadIntegrationsAdmin } from "@/lib/integrations/admin";
import { createClient } from "@/lib/supabase/server";
import { IntegrationsManager } from "./integrations-manager";

export default function IntegrationsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <IntegrationsAdmin />
    </Suspense>
  );
}

async function IntegrationsAdmin() {
  await requirePage("/integrations");
  const supabase = await createClient();
  const { clients } = await loadIntegrationsAdmin(supabase);

  return <IntegrationsManager clients={clients} />;
}
