/**
 * New-client validation, shared by the admin form and the server action, so the
 * rules live in one place and are enforced in every layer (the form for fast
 * feedback, the action because a POST can arrive without the form). Keep this
 * free of React and server-only imports so both sides can use it.
 */

export const CLIENT_NAME_MAX = 50;
export const WORKSPACE_LABEL_MAX = 40;
export const NAV_LABEL_MAX = 24;

/** A 6-digit hex colour, e.g. #FFA11A. The only accent format we store. */
export const HEX_COLOUR = /^#[0-9a-fA-F]{6}$/;

export type NewClientValues = {
  name: string;
  workspaceLabel: string;
  accent: string;
  features: Set<string> | string[];
};

export type NewClientErrors = {
  name?: string;
  workspaceLabel?: string;
  accent?: string;
  features?: string;
};

function featureCount(features: Set<string> | string[]): number {
  return Array.isArray(features) ? features.length : features.size;
}

/**
 * Returns an errors object; empty means valid. Messages are user-facing and
 * plain. Trims before measuring so trailing spaces never trip or pass a check.
 */
export function validateNewClient(v: NewClientValues): NewClientErrors {
  const errors: NewClientErrors = {};

  const name = v.name.trim();
  if (!name) errors.name = "Enter a client name.";
  else if (name.length > CLIENT_NAME_MAX) errors.name = `Keep the name to ${CLIENT_NAME_MAX} characters.`;

  if (v.workspaceLabel.trim().length > WORKSPACE_LABEL_MAX)
    errors.workspaceLabel = `Keep the label to ${WORKSPACE_LABEL_MAX} characters.`;

  const accent = v.accent.trim();
  if (accent && !HEX_COLOUR.test(accent)) errors.accent = "Use a 6-digit hex like #FFA11A.";

  if (featureCount(v.features) === 0) errors.features = "Turn on at least one feature.";

  return errors;
}

/**
 * Clean per-client feature label overrides before storing. Keeps only labels for
 * enabled, recognised features; trims, collapses whitespace, strips control
 * characters and caps length. An empty label means "use the default", so it is
 * dropped. Returns a plain record safe to persist as nav_labels. Shared by the
 * form and the server action, because a POST can arrive without the form.
 */
export function sanitiseNavLabels(
  raw: Record<string, string> | undefined | null,
  enabled: Iterable<string>,
): Record<string, string> {
  const allowed = new Set(enabled);
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const [key, value] of Object.entries(raw)) {
    if (!allowed.has(key) || typeof value !== "string") continue;
    const clean = value
      // Remove non-whitespace control characters outright; tabs and newlines
      // stay as whitespace and collapse to a single separating space next.
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, NAV_LABEL_MAX);
    if (clean) out[key] = clean;
  }
  return out;
}
