import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { FEATURE_KEYS, type FeatureKey } from "./features";

/**
 * Read model for the Clients admin page. Everything here goes through the
 * signed-in person's Supabase client, so row-level security still applies: an
 * admin sees every account, and the page is gated on accounts.manage anyway.
 */

export type AdminStaff = { userId: string; name: string; email: string };

export type AdminClient = {
  accountId: string;
  name: string;
  isDemo: boolean;
  /** Null when an account has no config row yet (treated as "all off"). */
  workspaceLabel: string | null;
  features: FeatureKey[];
  navLabels: Record<string, string>;
  accent: string | null;
  lead: AdminStaff | null;
  memberCount: number;
};

export type ClientsAdminData = { clients: AdminClient[]; staff: AdminStaff[] };

type ProfileRow = { id: string; full_name: string | null; email: string; role_id: string; archived_at: string | null };
type RoleRow = { id: string; kind: string };
type MemberRow = { account_id: string; user_id: string; is_lead: boolean };
type ConfigRow = { account_id: string; workspace_label: string; features: string[] | null; nav_labels: Record<string, unknown> | null; accent: string | null };
type AccountRow = { id: string; name: string; is_demo: boolean };

function staffName(p: ProfileRow): string {
  return p.full_name ?? p.email;
}

/** Load the clients, their configs, assigned managers, and the assignable staff. */
export async function loadClientsAdmin(supabase: SupabaseClient): Promise<ClientsAdminData> {
  const [accountsRes, configsRes, membersRes, profilesRes, rolesRes] = await Promise.all([
    supabase.from("accounts").select("id, name, is_demo").is("archived_at", null).order("name"),
    supabase.from("client_configs").select("account_id, workspace_label, features, nav_labels, accent"),
    supabase.from("account_members").select("account_id, user_id, is_lead"),
    supabase.from("profiles").select("id, full_name, email, role_id, archived_at"),
    supabase.from("roles").select("id, kind"),
  ]);

  const accounts = (accountsRes.data ?? []) as AccountRow[];
  const configs = (configsRes.data ?? []) as ConfigRow[];
  const members = (membersRes.data ?? []) as MemberRow[];
  const profiles = (profilesRes.data ?? []) as ProfileRow[];
  const roles = (rolesRes.data ?? []) as RoleRow[];

  const staffRoleIds = new Set(roles.filter((r) => r.kind === "staff").map((r) => r.id));
  const profileById = new Map(profiles.map((p) => [p.id, p] as const));
  const configByAccount = new Map(configs.map((c) => [c.account_id, c] as const));

  const staff: AdminStaff[] = profiles
    .filter((p) => staffRoleIds.has(p.role_id) && p.archived_at === null)
    .map((p) => ({ userId: p.id, name: staffName(p), email: p.email }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const clients: AdminClient[] = accounts.map((account) => {
    const accountMembers = members.filter((m) => m.account_id === account.id);
    const leadRow = accountMembers.find((m) => m.is_lead && staffRoleIds.has(profileById.get(m.user_id)?.role_id ?? ""));
    const leadProfile = leadRow ? profileById.get(leadRow.user_id) : undefined;
    const config = configByAccount.get(account.id);
    const navLabels: Record<string, string> = {};
    if (config?.nav_labels) {
      for (const [key, value] of Object.entries(config.nav_labels)) {
        if (typeof value === "string") navLabels[key] = value;
      }
    }

    return {
      accountId: account.id,
      name: account.name,
      isDemo: account.is_demo,
      workspaceLabel: config?.workspace_label ?? null,
      features: (config?.features ?? []).filter((f): f is FeatureKey => (FEATURE_KEYS as string[]).includes(f)),
      navLabels,
      accent: config?.accent ?? null,
      lead: leadProfile ? { userId: leadProfile.id, name: staffName(leadProfile), email: leadProfile.email } : null,
      memberCount: accountMembers.length,
    };
  });

  return { clients, staff };
}
