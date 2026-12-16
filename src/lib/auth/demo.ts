import "server-only";

/**
 * Hidden demo entry.
 *
 * Clicking the logo on the sign-in page signs in one fixed demo user. It lets
 * us show Hub to Campfire without sending them an invite or an email code,
 * while the real app stays invite only.
 *
 * It is safe because:
 *   - It is off unless DEMO_LOGIN_ENABLED is "true". Leave it off in any
 *     environment that holds, or will hold, real client data.
 *   - It only ever signs in DEMO_LOGIN_EMAIL, a client user who belongs to the
 *     demo account alone and can manage nothing.
 *   - The sign-in happens on the server with a password kept in server env
 *     (DEMO_LOGIN_PASSWORD), never sent to the browser, so there is no
 *     credential in the page to find or share.
 *
 * It is NOT a real access control: anyone who finds the click can enter the
 * demo. That is the point, and it is why the demo account must never hold real
 * data (see "Demo mode" in the plan).
 */
export function isDemoLoginEnabled(): boolean {
  return process.env.DEMO_LOGIN_ENABLED === "true";
}

export function demoLoginEmail(): string {
  return process.env.DEMO_LOGIN_EMAIL ?? "demo@example.com";
}

export function demoLoginPassword(): string | null {
  return process.env.DEMO_LOGIN_PASSWORD ?? null;
}
