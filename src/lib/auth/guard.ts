import "server-only";

import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { canAccessAccount, type Access, type AuthState } from "./access";
import { authorize } from "./authorize";
import { loadAuthState } from "./load-auth-state";
import type { Permission } from "./permissions";
import type { RouteId } from "./routes";

/**
 * The server-side guard. The proxy already refuses anything not allowed; these
 * repeat the same check where the data is read, so a mistake in one layer is
 * caught by the next. Row-level security in the database is the last layer.
 */

/** Who is asking. Read once per request. */
export const getAuthState = cache(async (): Promise<AuthState> => {
  const supabase = await createClient();
  return loadAuthState(supabase);
});

type Params = Record<string, string | string[] | undefined>;

/**
 * Call at the top of every non-public page, inside a Suspense boundary.
 * A test fails if a page.tsx with a non-public rule does not call this with its own route id.
 */
export async function requirePage(routeId: RouteId, params: Params = {}): Promise<Access> {
  const state = await getAuthState();
  const decision = authorize(routeId, "GET", state, params);
  if (!decision.ok) {
    redirect(decision.reason === "signed-out" ? "/sign-in" : "/no-access");
  }
  if (!state.access) redirect("/sign-in");
  return state.access;
}

type RouteContext = { params: Promise<Params> };
type GuardedHandler = (
  request: NextRequest,
  context: { params: Params; auth: AuthState },
) => Promise<Response> | Response;

/**
 * Wrap every route handler. A test fails if a route.ts does not wrap each
 * export in withRoute with its own route id.
 */
export function withRoute(routeId: RouteId, handler: GuardedHandler) {
  return async (request: NextRequest, context: RouteContext): Promise<Response> => {
    const params = (await context.params) ?? {};
    const state = await getAuthState();
    const decision = authorize(routeId, request.method, state, params);
    if (!decision.ok) {
      return decision.reason === "signed-out"
        ? NextResponse.json({ error: "Sign in required" }, { status: 401 })
        : NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return handler(request, { params, auth: state });
  };
}

/**
 * For Server Functions (server actions) and anything else that changes data.
 * They are reachable by POST from any page, so they MUST check for themselves.
 */
export async function requirePermission(permission: Permission, accountId?: string): Promise<Access> {
  const state = await getAuthState();
  const access = state.access;
  if (!access || !access.permissions.has(permission)) {
    throw new Error("Forbidden");
  }
  if (accountId !== undefined && !canAccessAccount(access, accountId)) {
    throw new Error("Forbidden");
  }
  return access;
}
