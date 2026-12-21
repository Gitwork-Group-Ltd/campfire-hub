"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/guard";
import { FEATURE_KEYS, isFeatureKey } from "@/lib/clients/features";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

const HEX = /^#[0-9a-f]{6}$/i;

type NewClientInput = {
  name: string;
  workspaceLabel?: string;
  features: string[];
  managerId?: string;
  accent?: string;
};

/** Create a client: a new account, its config, and (optionally) its manager. */
export async function createClientAction(input: NewClientInput): Promise<ActionResult> {
  await requirePermission("accounts.manage");

  const name = input.name?.trim();
  if (!name) return { ok: false, error: "Give the client a name." };

  const workspaceLabel = input.workspaceLabel?.trim() || name;
  const features = (input.features ?? []).filter(isFeatureKey);
  const accent = input.accent?.trim();
  if (accent && !HEX.test(accent)) return { ok: false, error: "The accent must be a hex colour like #FFA11A." };

  const supabase = await createClient();

  const { data: account, error: accountError } = await supabase
    .from("accounts")
    .insert({ name, is_demo: true })
    .select("id")
    .single();
  if (accountError || !account) return { ok: false, error: "Could not create the client. Try again." };

  const { error: configError } = await supabase.from("client_configs").insert({
    account_id: account.id,
    display_name: name,
    workspace_label: workspaceLabel,
    kind: "client",
    features,
    nav_labels: {},
    accent: accent || null,
  });
  if (configError) return { ok: false, error: "The client was created but its settings did not save. Open it and try again." };

  if (input.managerId) {
    const assigned = await assignManagerInternal(supabase, account.id, input.managerId);
    if (!assigned.ok) return assigned;
  }

  revalidatePath("/clients");
  return { ok: true };
}

/** Turn one feature on or off for a client. */
export async function setFeatureAction(accountId: string, feature: string, enabled: boolean): Promise<ActionResult> {
  await requirePermission("accounts.manage");
  if (!isFeatureKey(feature)) return { ok: false, error: "Unknown feature." };

  const supabase = await createClient();
  const { data: config, error: readError } = await supabase
    .from("client_configs")
    .select("features")
    .eq("account_id", accountId)
    .single();
  if (readError || !config) return { ok: false, error: "That client has no settings to change." };

  const current = new Set(((config.features as string[]) ?? []).filter(isFeatureKey));
  if (enabled) current.add(feature);
  else current.delete(feature);
  // Keep the stored order stable and known.
  const next = FEATURE_KEYS.filter((f) => current.has(f));

  const { error: writeError } = await supabase
    .from("client_configs")
    .update({ features: next, updated_at: new Date().toISOString() })
    .eq("account_id", accountId);
  if (writeError) return { ok: false, error: "The change did not save. Try again." };

  revalidatePath("/clients");
  return { ok: true };
}

/** Assign (or change) the account manager for a client. */
export async function assignManagerAction(accountId: string, managerId: string): Promise<ActionResult> {
  await requirePermission("accounts.manage");
  const supabase = await createClient();
  const result = await assignManagerInternal(supabase, accountId, managerId);
  if (result.ok) revalidatePath("/clients");
  return result;
}

async function assignManagerInternal(
  supabase: Awaited<ReturnType<typeof createClient>>,
  accountId: string,
  managerId: string,
): Promise<ActionResult> {
  // The chosen person must be active staff. The dropdown only offers staff, but
  // an action is reachable by POST, so check rather than trust.
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role_id, archived_at, roles(kind)")
    .eq("id", managerId)
    .maybeSingle();
  const role = profile?.roles as { kind?: string } | { kind?: string }[] | null | undefined;
  const kind = Array.isArray(role) ? role[0]?.kind : role?.kind;
  if (!profile || profile.archived_at || kind !== "staff") {
    return { ok: false, error: "Choose an active Campfire staff member." };
  }

  // One lead at a time: clear the current lead, then set the new one.
  const { error: clearError } = await supabase
    .from("account_members")
    .update({ is_lead: false })
    .eq("account_id", accountId)
    .eq("is_lead", true);
  if (clearError) return { ok: false, error: "Could not update the account manager. Try again." };

  const { error: upsertError } = await supabase
    .from("account_members")
    .upsert({ account_id: accountId, user_id: managerId, is_lead: true }, { onConflict: "account_id,user_id" });
  if (upsertError) return { ok: false, error: "Could not assign the account manager. Try again." };

  return { ok: true };
}
