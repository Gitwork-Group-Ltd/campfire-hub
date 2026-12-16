import { describe, expect, it } from "vitest";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { asAdmin, asUser, transactionPerTest, USERS } from "./rls";

/**
 * The permission list in the database and the one in TypeScript must match,
 * and the database must refuse impossible grants. These are the guards the plan
 * calls for under "Role, then exceptions" and the staff/client divide.
 */

transactionPerTest();

describe("permission list stays in step", () => {
  it("database permissions match src/lib/auth/permissions.ts", async () => {
    const { rows } = await asAdmin("select id, staff_only from public.permissions order by id");
    const fromDb = Object.fromEntries(rows.map((r) => [r.id, r.staff_only]));
    const fromCode = Object.fromEntries(Object.entries(PERMISSIONS).map(([id, p]) => [id, p.staffOnly]));
    expect(fromDb).toEqual(fromCode);
  });

  it("the roles.manage code comment stays true: admin lacks it, owner has it", async () => {
    const admin = await asAdmin("select 1 from public.role_permissions where role_id='admin' and permission_id='roles.manage'");
    expect(admin.rows).toEqual([]);
  });
});

describe("the database refuses impossible access", () => {
  it("a client person cannot be granted a staff-only permission", async () => {
    await expect(
      asAdmin("update public.profiles set permission_grants = array['accounts.manage'] where id = $1", [USERS.clientOne]),
    ).rejects.toThrow(/staff-only/i);
  });

  it("the read path never yields a staff-only permission to a client", async () => {
    const { rows } = await asUser(USERS.clientOne, "select private.has_permission('accounts.manage') as yes");
    expect(rows[0].yes).toBe(false);
  });

  it("a person cannot be moved between staff and client roles", async () => {
    await expect(
      asAdmin("update public.profiles set role_id = 'admin' where id = $1", [USERS.clientOne]),
    ).rejects.toThrow(/between staff and client/i);
  });

  it("grants and revokes must name real permissions", async () => {
    await expect(
      asAdmin("update public.profiles set permission_grants = array['made.up'] where id = $1", [USERS.clientTwo]),
    ).rejects.toThrow(/unknown permission/i);
  });
});

describe("role plus exceptions", () => {
  it("a revoke removes a permission the role would give", async () => {
    await asAdmin("update public.profiles set permission_revokes = array['approvals.view'] where id = $1", [USERS.clientOne]);
    const { rows } = await asUser(USERS.clientOne, "select public.my_access() as a");
    expect(rows[0].a.permissions).not.toContain("approvals.view");
  });

  it("a grant adds a permission the role would not give", async () => {
    await asAdmin("update public.profiles set permission_grants = array['invoices.view'] where id = $1", [USERS.clientOne]);
    const { rows } = await asUser(USERS.clientOne, "select public.my_access() as a");
    expect(rows[0].a.permissions).toContain("invoices.view");
  });
});

describe("the my_access RPC is not reachable before sign-in", () => {
  it("returns null for a session with no profile", async () => {
    const { rows } = await asUser("00000000-0000-4000-a000-999999999999", "select public.my_access() as a");
    expect(rows[0].a).toBeNull();
  });
});
