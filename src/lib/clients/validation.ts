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
