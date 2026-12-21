import { getAuthState } from "@/lib/auth/guard";
import { DEMO_PERSONAS, isDemoLoginEnabled, personaByEmail } from "@/lib/auth/demo";
import { navFor } from "@/lib/auth/nav";
import { clientConfigFor } from "@/lib/clients/config";
import { DemoSwitcher } from "./demo-switcher";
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

  const config = clientConfigFor(access);
  const items = navFor({ signedIn: true, access }, config);
  const scope = access.seeAllAccounts ? "All brands" : config.workspaceLabel;

  return (
    <>
      <ClientTheme />
      <HubChrome
        items={items.map((i) => ({ href: i.href, label: i.label }))}
        scope={scope}
        user={{
          name: access.fullName ?? "Demo Viewer",
          sub: access.kind === "staff" ? "Campfire team" : config.displayName,
          initials: toInitials(access.fullName ?? access.email),
        }}
      />
    </>
  );
}

/**
 * Applies a client's accent overrides as CSS variables on the hub. Emits
 * nothing when the client inherits the Campfire palette (the common case), so
 * it is a no-op for Wella today while giving a real client its own accent.
 */
export async function ClientTheme() {
  const state = await getAuthState();
  const config = clientConfigFor(state.access);
  const theme = config.theme;
  if (!theme || Object.keys(theme).length === 0) return null;

  const vars = Object.entries(theme)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
  // Scoped to .hub, so it only retints the signed-in product, never sign-in.
  return <style>{`.hub{${vars}}`}</style>;
}

/**
 * The demo banner, in the content column (not the chrome). In demo mode it also
 * carries the persona switcher, so the whole role model can be shown from one
 * session. The switcher only appears when demo entry is enabled AND the signed-in
 * user is a known demo persona, so it never shows to a real client.
 */
export async function DemoBanner() {
  const state = await getAuthState();
  const access = state.access;
  if (!access) return null;

  const activePersona = isDemoLoginEnabled() ? personaByEmail(access.email) : null;

  // Not a demo session: keep the plain banner for any scoped (non-see-all) view,
  // and show nothing for a full-access real user.
  if (!activePersona) {
    if (access.seeAllAccounts) return null;
    return (
      <div className="hub-demo-banner">
        <strong>Demo</strong>
        <span>Made-up data for showing Hub. No real client is named here.</span>
      </div>
    );
  }

  return (
    <div className="hub-demo-banner hub-demo-banner-switch">
      <div className="hub-demo-banner-text">
        <strong>Demo</strong>
        <span>Made-up data for showing Hub. Switch view to see each role.</span>
      </div>
      <DemoSwitcher
        personas={DEMO_PERSONAS.map((p) => ({ key: p.key, label: p.label, sublabel: p.sublabel }))}
        activeKey={activePersona.key}
      />
    </div>
  );
}

function toInitials(nameOrEmail: string): string {
  const name = nameOrEmail.includes("@") ? nameOrEmail.split("@")[0] : nameOrEmail;
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}
