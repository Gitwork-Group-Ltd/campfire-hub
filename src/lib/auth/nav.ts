import type { AuthState } from "./access";
import { authorize } from "./authorize";
import { ROUTES, type NavItem, type RouteId } from "./routes";

/**
 * Navigation built from the same registry and check the server uses, so it can
 * never offer a page that would refuse you. Account-scoped routes never appear here.
 */
export function navFor(state: AuthState): Array<NavItem & { href: RouteId }> {
  return (Object.entries(ROUTES) as Array<[RouteId, (typeof ROUTES)[RouteId]]>)
    .filter(([id, entry]) => "nav" in entry && !id.includes("[") && authorize(id, "GET", state).ok)
    .map(([id, entry]) => ({ href: id, label: (entry as { nav: NavItem }).nav.label }));
}
