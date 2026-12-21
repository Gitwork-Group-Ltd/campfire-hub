import { Suspense } from "react";
import { PageSkeleton } from "@/components/hub/ui";
import { requirePage } from "@/lib/auth/guard";
import { loadClientsAdmin } from "@/lib/clients/admin";
import { FEATURE_KEYS, FEATURES } from "@/lib/clients/features";
import { createClient } from "@/lib/supabase/server";
import { ClientsManager } from "./clients-manager";

export default function ClientsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ClientsAdmin />
    </Suspense>
  );
}

async function ClientsAdmin() {
  await requirePage("/clients");
  const supabase = await createClient();
  const { clients, staff } = await loadClientsAdmin(supabase);

  const catalogue = FEATURE_KEYS.map((key) => ({ key, label: FEATURES[key].label }));

  return <ClientsManager clients={clients} staff={staff} catalogue={catalogue} />;
}
