import { clientConfigFor, labelForFeature, type ClientConfig } from "@/lib/clients/config";
import { featureForRoute } from "@/lib/clients/features";
import type { AuthState } from "./access";
import { authorize } from "./authorize";
import { ROUTES, type NavItem, type RouteId } from "./routes";

/**
 * Navigation built from the same registry and check the server uses, so it can
 * never offer a page that would refuse you. Account-scoped routes never appear.
 *
 * Labels come from the client's config: a client sees their own wording (e.g.
 * "My Tasks" for Work), while what the link does is unchanged. Feature-gating
 * is already handled by authorize(), so a disabled feature simply won't pass.
 */
export function navFor(
  state: AuthState,
  config: ClientConfig = clientConfigFor(state.access),
): Array<NavItem & { href: RouteId }> {
  return (Object.entries(ROUTES) as Array<[RouteId, (typeof ROUTES)[RouteId]]>)
    .filter(([id, entry]) => "nav" in entry && !id.includes("[") && authorize(id, "GET", state).ok)
    .map(([id, entry]) => {
      const feature = featureForRoute(id);
      const nav = (entry as { nav: NavItem }).nav;
      const label = feature ? labelForFeature(config, feature) : nav.label;
      return { href: id, label, soon: nav.soon };
    });
}
