/**
 * The fixed list of permission ids.
 *
 * The database (supabase/migrations) is the source of truth for which role has
 * which permission. This file only lists the ids so TypeScript can check them.
 * A database test fails if this list and the `permissions` table differ.
 *
 * staffOnly: never takes effect for a client person, even if granted.
 */
export const PERMISSIONS = {
  "accounts.view": { staffOnly: false },
  "accounts.manage": { staffOnly: true },
  "accounts.seeAll": { staffOnly: true },
  "approvals.view": { staffOnly: false },
  "approvals.decide": { staffOnly: false },
  "delivery.view": { staffOnly: false },
  "delivery.edit": { staffOnly: true },
  "performance.view": { staffOnly: false },
  "invoices.view": { staffOnly: false },
  "tools.view": { staffOnly: false },
  "tools.manage": { staffOnly: true },
  "integrations.manage": { staffOnly: true },
  "api.keys": { staffOnly: true },
  "demo.view": { staffOnly: true },
  "demo.manage": { staffOnly: true },
  "users.invite": { staffOnly: false },
  "roles.manage": { staffOnly: true },
} as const satisfies Record<string, { staffOnly: boolean }>;

export type Permission = keyof typeof PERMISSIONS;

export const PERMISSION_IDS = Object.keys(PERMISSIONS) as Permission[];

export function isPermission(value: unknown): value is Permission {
  return typeof value === "string" && Object.hasOwn(PERMISSIONS, value);
}
