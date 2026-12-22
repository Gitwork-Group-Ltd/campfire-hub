import { describe, expect, it } from "vitest";
import { parseAccess, SIGNED_OUT, type AuthState } from "./access";
import { authorize } from "./authorize";
import { navFor } from "./nav";

const ACCOUNT_A = "00000000-0000-4000-b000-00000000000a";
const ACCOUNT_B = "00000000-0000-4000-b000-00000000000b";

function signedIn(overrides: Record<string, unknown>): AuthState {
  const access = parseAccess({
    user_id: "00000000-0000-4000-a000-000000000001",
    email: "person@example.com",
    full_name: null,
    role: "client_user",
    kind: "client",
    permissions: [],
    see_all_accounts: false,
    account_ids: [],
    ...overrides,
  });
  return { signedIn: true, access };
}

const clientOfA = signedIn({ role: "client_user", kind: "client", permissions: ["accounts.view"], account_ids: [ACCOUNT_A] });
const staffAssignedToA = signedIn({ role: "team_member", kind: "staff", permissions: ["accounts.view"], account_ids: [ACCOUNT_A] });
const staffSeeAll = signedIn({ role: "admin", kind: "staff", permissions: ["accounts.view", "accounts.seeAll"], see_all_accounts: true });
const noProfile: AuthState = { signedIn: true, access: null };
const noPermissions = signedIn({ permissions: [], account_ids: [ACCOUNT_A] });

describe("authorize", () => {
  it("lets anyone open public routes", () => {
    expect(authorize("/sign-in", "GET", SIGNED_OUT)).toEqual({ ok: true });
    expect(authorize("/api/health", "GET", SIGNED_OUT)).toEqual({ ok: true });
  });

  it("sends signed-out people to sign in", () => {
    expect(authorize("/", "GET", SIGNED_OUT)).toEqual({ ok: false, reason: "signed-out" });
    expect(authorize("/accounts", "GET", SIGNED_OUT)).toEqual({ ok: false, reason: "signed-out" });
  });

  it("refuses a signed-in person with no active profile everywhere but public routes", () => {
    expect(authorize("/", "GET", noProfile)).toEqual({ ok: false, reason: "forbidden" });
    expect(authorize("/accounts", "GET", noProfile)).toEqual({ ok: false, reason: "forbidden" });
    expect(authorize("/no-access", "GET", noProfile)).toEqual({ ok: true });
  });

  it("requires the route's permission", () => {
    expect(authorize("/accounts", "GET", noPermissions)).toEqual({ ok: false, reason: "forbidden" });
    expect(authorize("/accounts", "GET", clientOfA)).toEqual({ ok: true });
  });

  it("refuses methods a route does not list", () => {
    expect(authorize("/api/accounts", "DELETE", staffSeeAll)).toEqual({ ok: false, reason: "forbidden" });
    expect(authorize("/api/health", "POST", SIGNED_OUT)).toEqual({ ok: false, reason: "forbidden" });
    expect(authorize("/api/accounts", "HEAD", clientOfA)).toEqual({ ok: true });
  });

  describe("account scope", () => {
    it("lets a client user open their own account", () => {
      expect(authorize("/accounts/[accountId]", "GET", clientOfA, { accountId: ACCOUNT_A })).toEqual({ ok: true });
    });

    it("refuses a client user another client's account", () => {
      expect(authorize("/accounts/[accountId]", "GET", clientOfA, { accountId: ACCOUNT_B })).toEqual({
        ok: false,
        reason: "forbidden",
      });
    });

    it("refuses when the caller forgets to pass the accountId", () => {
      expect(authorize("/accounts/[accountId]", "GET", clientOfA)).toEqual({ ok: false, reason: "forbidden" });
    });

    it("limits staff without accounts.seeAll to their assigned accounts", () => {
      expect(authorize("/accounts/[accountId]", "GET", staffAssignedToA, { accountId: ACCOUNT_A }).ok).toBe(true);
      expect(authorize("/accounts/[accountId]", "GET", staffAssignedToA, { accountId: ACCOUNT_B }).ok).toBe(false);
    });

    it("lets staff with accounts.seeAll open any account", () => {
      expect(authorize("/accounts/[accountId]", "GET", staffSeeAll, { accountId: ACCOUNT_B }).ok).toBe(true);
    });

    it("never gives a client see-all, even if the data says so", () => {
      const sneaky = signedIn({
        kind: "client",
        permissions: ["accounts.view", "accounts.seeAll"],
        see_all_accounts: true,
        account_ids: [ACCOUNT_A],
      });
      expect(authorize("/accounts/[accountId]", "GET", sneaky, { accountId: ACCOUNT_B }).ok).toBe(false);
    });
  });
});

describe("parseAccess", () => {
  it("returns null for anything malformed", () => {
    expect(parseAccess(null)).toBeNull();
    expect(parseAccess({})).toBeNull();
    expect(parseAccess({ user_id: "x", email: "e", role: "r", kind: "alien", permissions: [], account_ids: [] })).toBeNull();
  });

  it("drops permission ids it does not know", () => {
    const state = signedIn({ permissions: ["accounts.view", "made.up"] });
    expect([...(state.access?.permissions ?? [])]).toEqual(["accounts.view"]);
  });
});

describe("navFor", () => {
  it("only offers pages the person can open", () => {
    // Accounts is reachable but not a nav item, so a client with just
    // accounts.view sees only Home.
    expect(navFor(clientOfA).map((i) => i.href)).toEqual(["/"]);
    expect(navFor(noPermissions).map((i) => i.href)).toEqual(["/"]);
    expect(navFor(SIGNED_OUT)).toEqual([]);
  });

  it("offers each product page the person's permissions unlock, in registry order", () => {
    const staff = signedIn({
      kind: "staff",
      role: "account_manager",
      permissions: ["accounts.view", "delivery.view", "delivery.edit", "performance.view", "approvals.view"],
    });
    expect(navFor(staff).map((i) => i.href)).toEqual([
      "/",
      "/work",
      "/organic-social",
      "/campaigns",
      "/community",
      "/creators",
      "/scope",
      "/reports",
      "/team",
      "/people",
      "/approvers",
    ]);
  });
});
