import "server-only";

/**
 * Hidden demo entry, with three personas.
 *
 * Clicking the logo on the sign-in page signs in a fixed demo user so we can
 * show Hub to Campfire without an invite or an email code, while the real app
 * stays invite only. In demo mode a switcher lets the presenter flip between
 * three views so one session can show the whole role model:
 *
 *   - admin   Campfire owner: every permission, sees all accounts.
 *   - staff   Campfire account manager: delivery and approvals, one client, no admin.
 *   - client  Wella One: the client's own view — their account only, no internals.
 *
 * Each persona is a REAL user in the database, so each view is produced by the
 * real permission and row-level-security model, not a front-end pretence. The
 * switch is a server-side password sign-in; the password lives in server env
 * (DEMO_LOGIN_PASSWORD) and never reaches the browser.
 *
 * It is safe because:
 *   - It is off unless DEMO_LOGIN_ENABLED is "true". Leave it off anywhere that
 *     holds, or will hold, real client data.
 *   - Every persona belongs to the made-up demo world only. None can reach real
 *     data, and the client persona is scoped to the demo client account alone.
 *
 * It is NOT access control: anyone who finds the click can enter the demo. That
 * is the point, and why the demo world must never hold real data.
 */

export type DemoPersonaKey = "admin" | "staff" | "client";

export type DemoPersona = {
  key: DemoPersonaKey;
  /** Shown as the primary label in the switcher. */
  label: string;
  /** Shown under the label: the role being demonstrated. */
  sublabel: string;
  /** The real demo user signed in for this persona. */
  email: string;
};

export const DEMO_PERSONAS: DemoPersona[] = [
  { key: "admin", label: "Campfire", sublabel: "Admin", email: "demo-admin@example.com" },
  { key: "staff", label: "Campfire", sublabel: "Account manager", email: "demo-staff@example.com" },
  { key: "client", label: "Wella One", sublabel: "Client view", email: "demo-wella@example.com" },
];

/** The persona the logo click and a fresh demo session start on. */
export const DEFAULT_PERSONA: DemoPersonaKey = "admin";

export function isDemoLoginEnabled(): boolean {
  return process.env.DEMO_LOGIN_ENABLED === "true";
}

export function demoLoginPassword(): string | null {
  return process.env.DEMO_LOGIN_PASSWORD ?? null;
}

export function personaByKey(key: string): DemoPersona | null {
  return DEMO_PERSONAS.find((p) => p.key === key) ?? null;
}

export function personaByEmail(email: string | null | undefined): DemoPersona | null {
  if (!email) return null;
  const lower = email.toLowerCase();
  return DEMO_PERSONAS.find((p) => p.email.toLowerCase() === lower) ?? null;
}
