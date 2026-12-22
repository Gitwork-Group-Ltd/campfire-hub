import { getAuthState } from "@/lib/auth/guard";
import { DEMO_PERSONAS, isDemoLoginEnabled, personaByEmail } from "@/lib/auth/demo";
import { navFor } from "@/lib/auth/nav";
import { clientConfigFor } from "@/lib/clients/config";
import { CampfireMark } from "./campfire-mark";
import { HubChrome } from "./hub-chrome";

/**
 * Reads auth once (React-cached, so no extra DB round trip) and feeds the
 * client chrome. It sits behind the layout's Suspense boundary; the layout
 * itself must never read auth.
 *
 * The brand/client shown at the top of the sidebar is white-labelled: Campfire
 * staff see Campfire, a client sees their own brand. The demo persona switcher
 * (demo sessions only) rides in the sidebar foot next to the account block, so
 * the whole role model can be shown without a separate top banner.
 */
export async function ChromeServer() {
  const state = await getAuthState();
  const access = state.access;
  if (!access) return null;

  const config = clientConfigFor(access);
  const items = navFor({ signedIn: true, access }, config);
  const isStaff = access.kind === "staff";
  const scope = access.seeAllAccounts ? "All brands" : config.workspaceLabel;

  const mark = <CampfireMark aria-hidden="true" />;
  const brand = isStaff
    ? { name: "Campfire", nameMuted: "Hub", sub: scope, mark }
    : { name: config.displayName, nameMuted: null, sub: "Client hub", mark };

  const demoMode = isDemoLoginEnabled();
  const activePersona = demoMode ? personaByEmail(access.email) : null;
  const demo = activePersona
    ? {
        personas: DEMO_PERSONAS.map((p) => ({
          key: p.key,
          label: p.label,
          sublabel: p.sublabel,
        })),
        activeKey: activePersona.key,
      }
    : null;

  return (
    <>
      <ClientTheme />
      <HubChrome
        items={items.map((i) => ({ href: i.href, label: i.label, soon: i.soon }))}
        brand={brand}
        demo={demo}
        demoMode={demoMode}
        user={{
          name: access.fullName ?? "Demo Viewer",
          sub: isStaff ? "Campfire team" : config.displayName,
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

function toInitials(nameOrEmail: string): string {
  const name = nameOrEmail.includes("@") ? nameOrEmail.split("@")[0] : nameOrEmail;
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}
