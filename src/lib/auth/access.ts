import { isPermission, type Permission } from "./permissions";

/**
 * The viewer's own client config, as stored in public.client_configs and read
 * through my_access(). A structural type (not the richer ClientConfig in
 * src/lib/clients) so this module stays free of that dependency. Null for staff.
 */
export type AccessClientConfig = {
  accountId: string;
  displayName: string;
  workspaceLabel: string;
  kind: "internal" | "client";
  features: string[];
  navLabels: Record<string, string>;
  accent: string | null;
};

/** Who the signed-in person is and what they may do. Built from public.my_access(). */
export type Access = {
  userId: string;
  email: string;
  fullName: string | null;
  role: string;
  kind: "staff" | "client";
  permissions: ReadonlySet<Permission>;
  seeAllAccounts: boolean;
  accountIds: ReadonlySet<string>;
  /** The viewer's white-label config (clients only); null for staff. */
  clientConfig: AccessClientConfig | null;
};

/**
 * The state of the current request.
 * signedIn with access null means a valid session but no active profile
 * (never invited, or archived). Such a person can open public pages only.
 */
export type AuthState = { signedIn: false; access: null } | { signedIn: true; access: Access | null };

export const SIGNED_OUT: AuthState = { signedIn: false, access: null };

/** Parse the JSON from public.my_access(). Anything unexpected means no access. */
export function parseAccess(raw: unknown): Access | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;

  if (typeof r.user_id !== "string" || typeof r.email !== "string" || typeof r.role !== "string") {
    return null;
  }
  if (r.kind !== "staff" && r.kind !== "client") return null;
  if (!Array.isArray(r.permissions) || !Array.isArray(r.account_ids)) return null;

  // Belt and braces: the database already drops staff-only permissions for clients.
  const permissions = new Set<Permission>(r.permissions.filter(isPermission));
  const seeAllAccounts = r.kind === "staff" && r.see_all_accounts === true;

  return {
    userId: r.user_id,
    email: r.email,
    fullName: typeof r.full_name === "string" ? r.full_name : null,
    role: r.role,
    kind: r.kind,
    permissions,
    seeAllAccounts,
    accountIds: new Set(r.account_ids.filter((id): id is string => typeof id === "string")),
    clientConfig: r.kind === "client" ? parseClientConfig(r.client_config) : null,
  };
}

/** Parse the client_config object from my_access(). Anything unexpected is null. */
function parseClientConfig(raw: unknown): AccessClientConfig | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.account_id !== "string") return null;
  if (typeof r.display_name !== "string" || typeof r.workspace_label !== "string") return null;
  if (r.kind !== "internal" && r.kind !== "client") return null;

  const features = Array.isArray(r.features)
    ? r.features.filter((f): f is string => typeof f === "string")
    : [];

  const navLabels: Record<string, string> = {};
  if (r.nav_labels && typeof r.nav_labels === "object") {
    for (const [key, value] of Object.entries(r.nav_labels as Record<string, unknown>)) {
      if (typeof value === "string") navLabels[key] = value;
    }
  }

  return {
    accountId: r.account_id,
    displayName: r.display_name,
    workspaceLabel: r.workspace_label,
    kind: r.kind,
    features,
    navLabels,
    accent: typeof r.accent === "string" ? r.accent : null,
  };
}

export function canAccessAccount(access: Access, accountId: string): boolean {
  return access.seeAllAccounts || access.accountIds.has(accountId);
}
