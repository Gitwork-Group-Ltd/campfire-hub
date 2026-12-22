import type { RouteId } from "@/lib/auth/routes";

/**
 * Product features: the toggleable building blocks of the hub.
 *
 * This is the first half of the "almost white-label" model. A feature groups
 * the route(s) of one product (a sidebar item) under a key Campfire can turn
 * on or off per client, and give a different label. See src/lib/clients/config.ts.
 *
 * What a feature can and cannot do, by design:
 *   - It NEVER grants access. Permissions (routes.ts) and row-level security
 *     are the only things that open a door. A feature can only keep a door the
 *     person could already open shut for a given client, or rename it.
 *   - So the effective check is: permission-allowed AND feature-enabled. Both
 *     live in the one authorize() function, so hiding is real, not cosmetic.
 *
 * `label` is the default sidebar text; a client config may override it
 * (e.g. Wella see "My Tasks" where the default is "Work"). Renaming changes
 * the words only, never what the page does.
 */
export type FeatureKey =
  | "home"
  | "work"
  | "organic-social"
  | "campaigns"
  | "community"
  | "creators"
  | "scope"
  | "reports"
  | "team"
  | "people"
  | "approvers"
  | "invoices"
  | "tools"
  | "settings";

type FeatureDef = {
  label: string;
  /** Every route this feature owns. Hiding the feature blocks all of them. */
  routes: RouteId[];
};

export const FEATURES = {
  home: { label: "Home", routes: ["/"] },
  work: { label: "Work", routes: ["/work"] },
  "organic-social": { label: "Organic social", routes: ["/organic-social"] },
  campaigns: { label: "Campaigns", routes: ["/campaigns"] },
  // Community management: flagging comment-section issues and sentiment to the
  // client (a Wella request). The CMs work the inbox; the hub surfaces what the
  // client should see or decide.
  community: { label: "Community", routes: ["/community"] },
  // The creator roster for a client's brands: who is making content and what
  // they have produced (a Wella ask for a visual UGC-creators overhaul).
  creators: { label: "Creators", routes: ["/creators"] },
  scope: { label: "Scope & delivery", routes: ["/scope"] },
  reports: { label: "Reports", routes: ["/reports"] },
  team: { label: "Team", routes: ["/team"] },
  people: { label: "People", routes: ["/people"] },
  approvers: { label: "Approvers", routes: ["/approvers"] },
  invoices: { label: "Invoices", routes: ["/invoices"] },
  tools: { label: "Tools", routes: ["/tools"] },
  settings: { label: "Settings", routes: ["/settings"] },
} as const satisfies Record<FeatureKey, FeatureDef>;

export const FEATURE_KEYS = Object.keys(FEATURES) as FeatureKey[];

/** The feature a route belongs to, or null for infrastructure (sign-in, api, accounts). */
export function featureForRoute(routeId: RouteId): FeatureKey | null {
  for (const key of FEATURE_KEYS) {
    if ((FEATURES[key].routes as readonly RouteId[]).includes(routeId)) return key;
  }
  return null;
}

export function isFeatureKey(value: unknown): value is FeatureKey {
  return typeof value === "string" && Object.hasOwn(FEATURES, value);
}
