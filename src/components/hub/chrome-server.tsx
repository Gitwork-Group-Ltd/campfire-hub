import { getAuthState } from "@/lib/auth/guard";
import { navFor } from "@/lib/auth/nav";
import { HubChrome } from "./hub-chrome";

/**
 * Reads auth once (React-cached, so no extra DB round trip) and feeds the
 * client chrome. It sits behind the layout's Suspense boundary; the layout
 * itself must never read auth.
 */
export async function ChromeServer() {
  const state = await getAuthState();
  const access = state.access;
  if (!access) return null;

  const items = navFor({ signedIn: true, access });
  const scope = access.seeAllAccounts ? "All brands" : "Demo Brand";

  return (
    <HubChrome
      items={items.map((i) => ({ href: i.href, label: i.label }))}
      scope={scope}
      user={{
        name: access.fullName ?? "Demo Viewer",
        sub: access.kind === "staff" ? "Campfire team" : "Client",
        initials: toInitials(access.fullName ?? access.email),
      }}
    />
  );
}

/** The demo banner. Separate so it renders in the content column, not the chrome. */
export async function DemoBanner() {
  const state = await getAuthState();
  if (!state.access || state.access.seeAllAccounts) return null;
  return (
    <div className="hub-demo-banner">
      <strong>Demo</strong>
      <span>Made-up data for showing Hub. No real client is named here.</span>
    </div>
  );
}

function toInitials(nameOrEmail: string): string {
  const name = nameOrEmail.includes("@") ? nameOrEmail.split("@")[0] : nameOrEmail;
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}
