/**
 * The catalogue of MCP servers and connectors Hub can wire to a client. Kept in
 * code (like the feature catalogue) so it can grow without a migration; the
 * per-client connection state lives in the client_integrations table.
 *
 * These are integration DEFINITIONS, not secrets. A real connection's
 * credentials never live here or in the browser — they are held server-side by
 * the MCP layer. This catalogue only says what exists and what it is for.
 */

export type IntegrationKey =
  | "creatorlab"
  | "knowledge-engine"
  | "scoro"
  | "slack"
  | "gdrive"
  | "meta"
  | "tiktok"
  | "youtube"
  | "stripe";

export type IntegrationCategory =
  | "Performance"
  | "Knowledge"
  | "Delivery"
  | "Social"
  | "Files"
  | "Comms"
  | "Finance";

export type Integration = {
  key: IntegrationKey;
  name: string;
  description: string;
  category: IntegrationCategory;
};

export const INTEGRATIONS: Record<IntegrationKey, Integration> = {
  creatorlab: {
    key: "creatorlab",
    name: "CreatorLab",
    description: "Campfire's performance data for reports and dashboards.",
    category: "Performance",
  },
  "knowledge-engine": {
    key: "knowledge-engine",
    name: "Knowledge Engine",
    description: "Campfire's second-brain data engine (self-hosted, with a local model) for search and retrieval.",
    category: "Knowledge",
  },
  scoro: {
    key: "scoro",
    name: "Scoro",
    description: "Delivery, scope and time tracked against the retainer.",
    category: "Delivery",
  },
  slack: {
    key: "slack",
    name: "Slack",
    description: "Post approvals and delivery updates to a shared channel.",
    category: "Comms",
  },
  gdrive: {
    key: "gdrive",
    name: "Google Drive",
    description: "Pull briefs and assets from a shared drive.",
    category: "Files",
  },
  meta: {
    key: "meta",
    name: "Meta",
    description: "Instagram and Facebook organic performance.",
    category: "Social",
  },
  tiktok: {
    key: "tiktok",
    name: "TikTok",
    description: "TikTok organic performance.",
    category: "Social",
  },
  youtube: {
    key: "youtube",
    name: "YouTube",
    description: "YouTube channel and video performance.",
    category: "Social",
  },
  stripe: {
    key: "stripe",
    name: "Stripe",
    description: "Invoice status for the billing view.",
    category: "Finance",
  },
};

/** Catalogue order, used for stable display and storage. */
export const INTEGRATION_KEYS = Object.keys(INTEGRATIONS) as IntegrationKey[];

export const INTEGRATION_CATEGORIES: IntegrationCategory[] = [
  "Performance",
  "Knowledge",
  "Delivery",
  "Social",
  "Files",
  "Comms",
  "Finance",
];

export function isIntegrationKey(value: string): value is IntegrationKey {
  return value in INTEGRATIONS;
}

/** The connection states a client_integrations row can hold. */
export type IntegrationStatus = "connected" | "error" | "disconnected";

export function isIntegrationStatus(value: string): value is IntegrationStatus {
  return value === "connected" || value === "error" || value === "disconnected";
}
