import { isPermission, type Permission } from "./permissions";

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
  };
}

export function canAccessAccount(access: Access, accountId: string): boolean {
  return access.seeAllAccounts || access.accountIds.has(accountId);
}
