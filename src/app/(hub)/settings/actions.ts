"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/auth/guard";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Create an API key. The full key is returned once, here, and never stored. */
export async function createApiKey(
  name: string,
): Promise<{ ok: true; key: string } | { ok: false; error: string }> {
  const access = await requirePermission("api.keys");
  const clean = (name ?? "").trim();
  if (clean.length === 0) return { ok: false, error: "Give the key a name." };
  if (clean.length > 80) return { ok: false, error: "Keep the name under 80 characters." };

  const secret = randomBytes(24).toString("hex");
  const key = `cfh_live_${secret}`;
  const prefix = `${key.slice(0, 16)}…`;
  const tokenHash = createHash("sha256").update(key).digest("hex");

  const supabase = await createClient();
  const { error } = await supabase
    .from("api_keys")
    .insert({ name: clean, prefix, token_hash: tokenHash, created_by: access.userId });
  if (error) return { ok: false, error: "Could not create the key. Try again." };

  revalidatePath("/settings");
  return { ok: true, key };
}

export async function revokeApiKey(id: string): Promise<ActionResult> {
  await requirePermission("api.keys");
  const supabase = await createClient();
  const { error } = await supabase.from("api_keys").update({ status: "revoked" }).eq("id", id);
  if (error) return { ok: false, error: "Could not revoke the key." };
  revalidatePath("/settings");
  return { ok: true };
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function createInvitation(input: {
  email: string;
  roleId: string;
  accountId?: string | null;
}): Promise<ActionResult> {
  const access = await requirePermission("users.invite");
  const email = (input.email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Enter a valid work email." };
  if (!input.roleId) return { ok: false, error: "Choose a role." };

  const supabase = await createClient();
  const { error } = await supabase.from("invitations").insert({
    email,
    role_id: input.roleId,
    account_id: input.accountId || null,
    invited_by: access.userId,
  });
  // RLS also requires active staff, so a client admin is refused here.
  if (error) return { ok: false, error: "Could not create the invitation. Check the role and account." };

  revalidatePath("/settings");
  return { ok: true };
}

export async function revokeInvitation(id: string): Promise<ActionResult> {
  await requirePermission("users.invite");
  const supabase = await createClient();
  const { error } = await supabase.from("invitations").update({ status: "revoked" }).eq("id", id);
  if (error) return { ok: false, error: "Could not revoke the invitation." };
  revalidatePath("/settings");
  return { ok: true };
}

/** Export one account's data as JSON (GDPR/CCPA data-portability). */
export async function exportAccountData(
  accountId: string,
): Promise<{ ok: true; data: unknown; filename: string } | { ok: false; error: string }> {
  await requirePermission("accounts.manage");
  const supabase = await createClient();

  const { data: account } = await supabase
    .from("accounts")
    .select("id, name, created_at, archived_at")
    .eq("id", accountId)
    .maybeSingle();
  if (!account) return { ok: false, error: "Account not found or not accessible." };

  const tables = [
    "brands",
    "deliverables",
    "campaigns",
    "content_posts",
    "reports",
    "approvals",
    "invoices",
    "scope_lines",
    "client_contacts",
  ] as const;

  const out: Record<string, unknown> = { account, exported_at: new Date().toISOString() };
  for (const table of tables) {
    const { data } = await supabase.from(table).select("*").eq("account_id", accountId);
    out[table] = data ?? [];
  }

  const slug =
    String(account.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "account";
  return { ok: true, data: out, filename: `campfire-hub-${slug}-${new Date().toISOString().slice(0, 10)}.json` };
}
