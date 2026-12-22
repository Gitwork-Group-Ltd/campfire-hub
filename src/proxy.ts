import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SIGNED_OUT } from "@/lib/auth/access";
import { authorize } from "@/lib/auth/authorize";
import { loadAuthState } from "@/lib/auth/load-auth-state";
import { matchRoute, ROUTES, ruleFor } from "@/lib/auth/routes";
import { supabaseEnv } from "@/lib/supabase/env";

/**
 * Blocked unless allowed. Runs before every page and route handler:
 *   1. A path not in the route registry gets a 404.
 *   2. Otherwise the route's rule is checked against the signed-in person.
 * Pages and route handlers check again (src/lib/auth/guard.ts), and row-level
 * security checks again in the database.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/") || pathname.startsWith("/auth/");

  const match = matchRoute(pathname);
  if (!match) {
    return isApi ? NextResponse.json({ error: "Not found" }, { status: 404 }) : new NextResponse("Not found", { status: 404 });
  }

  // Refresh the session cookie on every request, per @supabase/ssr.
  let response = NextResponse.next({ request });
  const { url, publishableKey } = supabaseEnv();
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });

  const rule = ruleFor(ROUTES[match.id].rule, request.method);
  // Public routes skip the database lookup; everything else loads the person's access.
  const state = rule && rule.access !== "public" ? await loadAuthState(supabase) : SIGNED_OUT;
  const decision = authorize(match.id, request.method, state, match.params);

  if (decision.ok) return response;

  let refusal: NextResponse;
  if (decision.reason === "signed-out") {
    if (isApi) {
      refusal = NextResponse.json({ error: "Sign in required" }, { status: 401 });
    } else {
      const signIn = new URL("/sign-in", request.url);
      signIn.searchParams.set("next", pathname + request.nextUrl.search);
      refusal = NextResponse.redirect(signIn);
    }
  } else {
    refusal = isApi
      ? NextResponse.json({ error: "Forbidden" }, { status: 403 })
      : NextResponse.redirect(new URL("/no-access", request.url));
  }

  // Keep any refreshed session cookies on the refusal too.
  for (const cookie of response.cookies.getAll()) refusal.cookies.set(cookie);
  return refusal;
}

export const config = {
  // Everything except Next.js internals and static assets served from /public
  // (the favicon, brand mark, images, fonts). Those carry no protected data, so
  // they bypass the registry — pages and API routes never end in these
  // extensions, so this does not open a hole in "blocked unless allowed".
  matcher: [
    "/((?!_next/|__nextjs|.*\\.(?:ico|svg|png|jpg|jpeg|gif|webp|avif|txt|xml|woff2?|ttf|otf)$).*)",
  ],
};
