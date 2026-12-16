import { canAccessAccount, type AuthState } from "./access";
import { ruleFor, ROUTES, type RouteId } from "./routes";

export type Decision =
  | { ok: true }
  /** Not signed in: send them to sign in. */
  | { ok: false; reason: "signed-out" }
  /** Signed in but not allowed, or the method is not allowed. */
  | { ok: false; reason: "forbidden" };

const ALLOW: Decision = { ok: true };

/**
 * The one permission check. Used by the proxy for every request, and again by
 * pages, route handlers and server actions. Pure, so it is easy to test.
 */
export function authorize(
  routeId: RouteId,
  method: string,
  state: AuthState,
  params: Record<string, string | string[] | undefined> = {},
): Decision {
  const rule = ruleFor(ROUTES[routeId].rule, method);
  if (!rule) return { ok: false, reason: "forbidden" };
  if (rule.access === "public") return ALLOW;

  if (!state.signedIn) return { ok: false, reason: "signed-out" };
  const { access } = state;
  if (!access) return { ok: false, reason: "forbidden" };

  if (rule.access === "permission" && !access.permissions.has(rule.permission)) {
    return { ok: false, reason: "forbidden" };
  }

  // Account scope. Applies to every non-public route with an [accountId]
  // segment. Decided by the route, not the caller: a missing accountId is refused.
  if (isAccountScoped(routeId)) {
    const accountId = params.accountId;
    if (typeof accountId !== "string" || !canAccessAccount(access, accountId)) {
      return { ok: false, reason: "forbidden" };
    }
  }

  return ALLOW;
}

export function isAccountScoped(routeId: RouteId): boolean {
  return routeId.split("/").includes("[accountId]");
}
