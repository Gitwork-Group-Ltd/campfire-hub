import { describe, expect, it } from "vitest";
import { ROUTES } from "@/lib/auth/routes";
import { FEATURE_ICONS } from "./feature-icons";
import { FEATURE_KEYS, FEATURES, featureForRoute } from "./features";

// The sidebar, the Home tiles and the onboarding preview are all generated from
// these three tables. If a new feature lands without an icon or points at a path
// that was never registered, the UI breaks silently. Keep them in lockstep.
describe("feature catalogue stays consistent", () => {
  it("gives every feature an icon", () => {
    for (const key of FEATURE_KEYS) {
      expect(FEATURE_ICONS[key], `no icon for feature "${key}"`).toBeDefined();
    }
  });

  it("has no icon for a feature that does not exist", () => {
    for (const key of Object.keys(FEATURE_ICONS)) {
      expect(FEATURE_KEYS, `icon for unknown feature "${key}"`).toContain(key);
    }
  });

  it("only points features at registered routes", () => {
    for (const key of FEATURE_KEYS) {
      for (const route of FEATURES[key].routes) {
        expect(route in ROUTES, `feature "${key}" points at unregistered route "${route}"`).toBe(true);
      }
    }
  });

  it("maps each feature route back to its own feature", () => {
    for (const key of FEATURE_KEYS) {
      for (const route of FEATURES[key].routes) {
        expect(featureForRoute(route)).toBe(key);
      }
    }
  });
});
