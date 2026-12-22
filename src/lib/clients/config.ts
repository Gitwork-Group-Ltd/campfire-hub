import type { Access, AccessClientConfig } from "@/lib/auth/access";
import type { RouteId } from "@/lib/auth/routes";
import { accentTheme, type AccentTokens } from "./accent";
import { FEATURES, featureForRoute, isFeatureKey, type FeatureKey } from "./features";

/**
 * Client configuration: the "almost white-label" layer.
 *
 * Campfire runs one hub and onboards many clients onto it. Each client gets the
 * SAME product, wired the same way, but Campfire can, per client:
 *   - turn product features on or off        (features)
 *   - rename a sidebar item                   (navLabels)  — words only
 *   - set the workspace name and brand set    (displayName, brandIds)
 *   - tint the accent colour                  (theme)
 * It is "not quite" white-label: the behaviour of every feature is fixed, and
 * the security model (permissions + row-level security) is identical for all.
 *
 * This config can only ever NARROW or RELABEL. Access is granted only by
 * permissions and RLS. The effective rule, enforced in one place (authorize),
 * is: permission-allowed AND feature-enabled-for-this-client.
 *
 * NOTE: a real deployment resolves a client's config from the account the
 * person belongs to (a `client_configs` table, loaded in my_access). Here it is
 * in code so the demo and the devs have one readable source to build from.
 */

/**
 * Accent overrides: the CSS custom properties the hub reads. Built from a single
 * stored hex by `accentTheme`, so a client picks one colour and the fill, the
 * text-on-fill, the accent-as-text and the hover tint all follow.
 */
export type ThemeOverrides = Partial<AccentTokens>;

export type ClientConfig = {
  /** Stable key, e.g. "wella". Not shown to people. */
  id: string;
  /** How the workspace is named in the UI, e.g. "Wella One". */
  displayName: string;
  /** The sidebar scope line. Usually the same as displayName. */
  workspaceLabel: string;
  kind: "internal" | "client";
  /** Brand ids (into the demo BRANDS; real: the client's accounts/brands). */
  brandIds: string[];
  /** Product features this client gets. Intersected with permissions. */
  features: FeatureKey[];
  /** Per-feature label overrides. Changes the words, never the behaviour. */
  navLabels: Partial<Record<FeatureKey, string>>;
  /** Optional accent overrides. Omit to inherit the Campfire palette. */
  theme?: ThemeOverrides;
};

/**
 * Campfire's own view: every feature, default labels. Used for staff, who work
 * across clients. Their permissions still decide what they can actually open.
 */
export const CAMPFIRE_INTERNAL: ClientConfig = {
  id: "campfire",
  displayName: "Campfire",
  workspaceLabel: "Campfire",
  kind: "internal",
  brandIds: [],
  features: Object.keys(FEATURES) as FeatureKey[],
  navLabels: {},
};

/**
 * Wella One: the first configured client (the demo).
 *
 * Feature set reflects the Wella action plan: a client sees delivery and
 * performance, not Campfire's internal admin (team, people, tools, settings are
 * left off here and are staff-only by permission anyway). "Work" is renamed
 * "My Tasks" and "Organic social" to "Social", per the CS feedback.
 * Accent is Wella's brand red (#BB0C2F); `accentTheme` derives the readable
 * text-on-fill and hover tints from it.
 */
export const WELLA: ClientConfig = {
  id: "wella",
  displayName: "Wella One",
  workspaceLabel: "Wella One",
  kind: "client",
  brandIds: ["wella", "harbour", "vera", "fieldday", "norr", "ode"],
  features: ["home", "work", "organic-social", "campaigns", "community", "creators", "scope", "reports", "approvers", "invoices"],
  navLabels: {
    work: "My Tasks",
    "organic-social": "Social",
  },
  theme: accentTheme("#BB0C2F") ?? undefined,
};

/** Client configs by account id. Unknown clients fall back to DEFAULT_CLIENT. */
export const CLIENTS: Record<string, ClientConfig> = {
  // Reserved for config pinned in code. The live source is the database
  // (client_configs), read through access.clientConfig; this and DEFAULT_CLIENT
  // are only the fallback when a client account has no row yet.
};

const DEFAULT_CLIENT = WELLA;

/**
 * Turn the viewer's stored config (from the database, via my_access) into a
 * ClientConfig, keeping only features and labels the code still recognises. This
 * is where "the admin toggled a feature" becomes an effective rule.
 */
export function clientConfigFromAccess(stored: AccessClientConfig): ClientConfig {
  const features = stored.features.filter(isFeatureKey);
  const navLabels: Partial<Record<FeatureKey, string>> = {};
  for (const [key, label] of Object.entries(stored.navLabels)) {
    if (isFeatureKey(key)) navLabels[key] = label;
  }
  return {
    id: stored.accountId,
    displayName: stored.displayName,
    workspaceLabel: stored.workspaceLabel,
    kind: stored.kind,
    brandIds: [],
    features,
    navLabels,
    theme: stored.accent ? (accentTheme(stored.accent) ?? undefined) : undefined,
  };
}

/**
 * The config for whoever is asking. Staff get the internal view (every feature);
 * their permissions still decide what they can open. A client gets their stored
 * config from the database; the code configs are only a fallback.
 */
export function clientConfigFor(access: Access | null): ClientConfig {
  if (!access || access.kind === "staff") return CAMPFIRE_INTERNAL;
  if (access.clientConfig) return clientConfigFromAccess(access.clientConfig);
  for (const accountId of access.accountIds) {
    if (CLIENTS[accountId]) return CLIENTS[accountId];
  }
  return DEFAULT_CLIENT;
}

export function isFeatureEnabled(config: ClientConfig, key: FeatureKey): boolean {
  return config.features.includes(key);
}

/** The sidebar label for a feature: the client's override, else the default. */
export function labelForFeature(config: ClientConfig, key: FeatureKey): string {
  return config.navLabels[key] ?? FEATURES[key].label;
}

/**
 * Whether a route is enabled for this client. Infrastructure routes (sign-in,
 * accounts, api) belong to no feature and are always enabled (still subject to
 * permissions). A route whose feature is turned off is blocked, not just hidden.
 */
export function isRouteEnabled(config: ClientConfig, routeId: RouteId): boolean {
  const feature = featureForRoute(routeId);
  if (feature === null) return true;
  return isFeatureEnabled(config, feature);
}
