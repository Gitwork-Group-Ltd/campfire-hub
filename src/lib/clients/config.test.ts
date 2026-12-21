import { describe, expect, it } from "vitest";
import type { Access } from "@/lib/auth/access";
import { authorize } from "@/lib/auth/authorize";
import type { Permission } from "@/lib/auth/permissions";
import {
  CAMPFIRE_INTERNAL,
  WELLA,
  clientConfigFor,
  isRouteEnabled,
  labelForFeature,
} from "./config";

function access(partial: Partial<Access>): Access {
  return {
    userId: "u",
    email: "p@example.com",
    fullName: "Person",
    role: "client_admin",
    kind: "client",
    permissions: new Set<Permission>(),
    seeAllAccounts: false,
    accountIds: new Set<string>(),
    ...partial,
  };
}

describe("client config resolution", () => {
  it("gives staff the full internal config", () => {
    expect(clientConfigFor(access({ kind: "staff" }))).toBe(CAMPFIRE_INTERNAL);
  });

  it("gives a client their config (Wella in the demo)", () => {
    expect(clientConfigFor(access({ kind: "client" }))).toBe(WELLA);
  });
});

describe("feature gating only narrows", () => {
  it("blocks a route whose feature the client has turned off", () => {
    expect(isRouteEnabled(WELLA, "/team")).toBe(false);
    expect(isRouteEnabled(WELLA, "/settings")).toBe(false);
  });

  it("allows a route whose feature is on", () => {
    expect(isRouteEnabled(WELLA, "/campaigns")).toBe(true);
    expect(isRouteEnabled(WELLA, "/work")).toBe(true);
  });

  it("leaves internal staff with every feature", () => {
    expect(isRouteEnabled(CAMPFIRE_INTERNAL, "/team")).toBe(true);
    expect(isRouteEnabled(CAMPFIRE_INTERNAL, "/settings")).toBe(true);
  });

  it("never gates infrastructure routes", () => {
    expect(isRouteEnabled(WELLA, "/accounts")).toBe(true);
    expect(isRouteEnabled(WELLA, "/sign-in")).toBe(true);
  });
});

describe("label overrides change words, not behaviour", () => {
  it("applies the client's wording", () => {
    expect(labelForFeature(WELLA, "work")).toBe("My Tasks");
    expect(labelForFeature(WELLA, "organic-social")).toBe("Social");
  });

  it("falls back to the default label", () => {
    expect(labelForFeature(CAMPFIRE_INTERNAL, "work")).toBe("Work");
    expect(labelForFeature(WELLA, "campaigns")).toBe("Campaigns");
  });
});

describe("authorize enforces the feature gate after permissions", () => {
  // A client who HAS the permission but whose client has the feature off is
  // still refused: config narrows, it does not grant.
  const clientWithDelivery = access({
    kind: "client",
    permissions: new Set<Permission>(["delivery.view", "delivery.edit"] as Permission[]),
  });

  it("refuses a permitted-but-disabled feature", () => {
    // Wella turns Team off; even with delivery.edit the route is blocked.
    expect(authorize("/team", "GET", { signedIn: true, access: clientWithDelivery }).ok).toBe(false);
  });

  it("allows a permitted-and-enabled feature", () => {
    expect(authorize("/work", "GET", { signedIn: true, access: clientWithDelivery }).ok).toBe(true);
  });
});
