import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * Read models for the workspace admin area (Settings): API keys, invitations,
 * and the role/account option lists the invite form needs.
 */

function embeddedName(value: unknown): string | null {
  if (!value) return null;
  const row = Array.isArray(value) ? value[0] : value;
  return (row as { full_name?: string | null })?.full_name ?? null;
}

export type ApiKeyRow = {
  id: string;
  name: string;
  prefix: string;
  status: "active" | "revoked";
  lastUsedAt: string | null;
  createdAt: string;
  createdByName: string | null;
};

export async function listApiKeys(): Promise<ApiKeyRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("api_keys")
    .select("id, name, prefix, status, last_used_at, created_at, creator:created_by(full_name)")
    .order("created_at", { ascending: false });

  return (data ?? []).map((r) => ({
    id: r.id as string,
    name: r.name as string,
    prefix: r.prefix as string,
    status: r.status === "revoked" ? "revoked" : "active",
    lastUsedAt: (r.last_used_at as string | null) ?? null,
    createdAt: r.created_at as string,
    createdByName: embeddedName(r.creator),
  }));
}

export type InvitationRow = {
  id: string;
  email: string;
  roleLabel: string;
  accountName: string | null;
  status: "pending" | "accepted" | "revoked";
  createdAt: string;
  invitedByName: string | null;
};

export async function listInvitations(): Promise<InvitationRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invitations")
    .select(
      "id, email, status, created_at, role:role_id(label), account:account_id(name), inviter:invited_by(full_name)",
    )
    .order("created_at", { ascending: false });

  return (data ?? []).map((r) => {
    const role = r.role as { label?: string } | { label?: string }[] | null;
    const account = r.account as { name?: string } | { name?: string }[] | null;
    const roleLabel = (Array.isArray(role) ? role[0]?.label : role?.label) ?? "—";
    const accountName = (Array.isArray(account) ? account[0]?.name : account?.name) ?? null;
    const status = r.status === "accepted" ? "accepted" : r.status === "revoked" ? "revoked" : "pending";
    return {
      id: r.id as string,
      email: r.email as string,
      roleLabel,
      accountName,
      status,
      createdAt: r.created_at as string,
      invitedByName: embeddedName(r.inviter),
    };
  });
}

export type RoleOption = { id: string; label: string; kind: "staff" | "client" };

export async function listRoleOptions(): Promise<RoleOption[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("roles").select("id, label, kind, rank").order("rank", { ascending: false });
  return (data ?? []).map((r) => ({
    id: r.id as string,
    label: r.label as string,
    kind: r.kind === "client" ? "client" : "staff",
  }));
}

export type AccountOption = { id: string; name: string };

export async function listAccountOptions(): Promise<AccountOption[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("accounts").select("id, name").is("archived_at", null).order("name");
  return (data ?? []).map((r) => ({ id: r.id as string, name: r.name as string }));
}
