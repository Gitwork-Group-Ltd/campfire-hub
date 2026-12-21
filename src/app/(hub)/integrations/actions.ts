"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/guard";
import { isIntegrationKey } from "@/lib/integrations/catalogue";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Connect or disconnect one integration for one client. Upserts the row so the
 * first connect creates it. Disconnecting keeps the row (status changes) so its
 * last-synced history is not lost. RLS re-checks accounts.manage on write.
 */
export async function setIntegrationAction(
  accountId: string,
  integration: string,
  connect: boolean,
): Promise<ActionResult> {
  await requirePermission("accounts.manage");
  if (!isIntegrationKey(integration)) return { ok: false, error: "Unknown integration." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("client_integrations")
    .upsert(
      {
        account_id: accountId,
        integration_key: integration,
        status: connect ? "connected" : "disconnected",
        last_synced_at: connect ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "account_id,integration_key" },
    );

  if (error) return { ok: false, error: "Could not update that integration. Try again." };

  revalidatePath("/integrations");
  return { ok: true };
}
