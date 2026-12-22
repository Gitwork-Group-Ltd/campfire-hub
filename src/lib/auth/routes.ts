import type { Permission } from "./permissions";

/**
 * Every page and API route in the app, and who may open it.
 *
 * Blocked unless allowed:
 *   - A request to a path that is not listed here is refused (404) by src/proxy.ts.
 *   - src/lib/auth/routes.test.ts fails if a page.tsx or route.ts exists without
 *     an entry here, if an entry has no file, or if the file does not call its guard.
 *
 * Keys are App Router paths exactly as the folders spell them, with route
 * groups such as (marketing) left out: "/accounts/[accountId]".
 *
 * Any route with an [accountId] segment is also checked against the account
 * scope: the person must belong to that account, or be staff with accounts.seeAll.
 */

export type RouteRule =
  /** Anyone, signed in or not. Use sparingly. */
  | { access: "public" }
  /** Anyone with an active profile. A deliberate choice, not a default. */
  | { access: "signedIn" }
  /** Anyone with an active profile and this permission. */
  | { access: "permission"; permission: Permission };

export const HTTP_METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];

/**
 * A route either has one rule for every method, or a rule per method.
 * With per-method rules, a method that is not listed is refused.
 */
export type RouteEntry = RouteRule | { methods: Partial<Record<HttpMethod, RouteRule>> };

/** Shown in the generated navigation. Products only: see "Clean sidebar rules" in the plan. */
export type NavItem = { label: string; soon?: boolean };

type Registry = Record<string, { rule: RouteEntry; nav?: NavItem }>;

export const ROUTES = {
  // Pages — top navigation. The order here is the order in the nav.
  "/": { rule: { access: "signedIn" }, nav: { label: "Home" } },
  "/work": { rule: { access: "permission", permission: "delivery.view" }, nav: { label: "Work" } },
  "/organic-social": { rule: { access: "permission", permission: "delivery.view" }, nav: { label: "Organic social" } },
  "/campaigns": { rule: { access: "permission", permission: "delivery.view" }, nav: { label: "Campaigns" } },
  "/community": { rule: { access: "permission", permission: "delivery.view" }, nav: { label: "Community" } },
  "/creators": { rule: { access: "permission", permission: "delivery.view" }, nav: { label: "Creators" } },
  "/scope": { rule: { access: "permission", permission: "delivery.view" }, nav: { label: "Scope & delivery" } },
  "/reports": { rule: { access: "permission", permission: "performance.view" }, nav: { label: "Reports" } },
  "/team": { rule: { access: "permission", permission: "delivery.edit" }, nav: { label: "Team" } },
  "/people": { rule: { access: "permission", permission: "delivery.edit" }, nav: { label: "People" } },
  "/approvers": { rule: { access: "permission", permission: "approvals.view" }, nav: { label: "Approvers" } },
  "/invoices": { rule: { access: "permission", permission: "invoices.view" }, nav: { label: "Invoices" } },
  "/tools": { rule: { access: "permission", permission: "tools.view" }, nav: { label: "Tools" } },
  "/clients": { rule: { access: "permission", permission: "accounts.manage" }, nav: { label: "Clients" } },
  "/clients/theme": { rule: { access: "permission", permission: "accounts.manage" } },
  "/integrations": { rule: { access: "permission", permission: "accounts.manage" }, nav: { label: "Integrations" } },
  "/hook-book": { rule: { access: "permission", permission: "accounts.manage" }, nav: { label: "Hook Book", soon: true } },
  "/legal": { rule: { access: "permission", permission: "accounts.manage" }, nav: { label: "Legal" } },
  "/settings": { rule: { access: "permission", permission: "integrations.manage" } },
  "/developers": { rule: { access: "permission", permission: "api.keys" } },
  // The living component catalogue. Internal: same gate as Settings.
  "/design-system": { rule: { access: "permission", permission: "integrations.manage" } },

  // Pages — reachable, but not shown in the top nav.
  "/sign-in": { rule: { access: "public" } },
  "/no-access": { rule: { access: "public" } },
  "/legal/[slug]": { rule: { access: "public" } },
  "/accounts": { rule: { access: "permission", permission: "accounts.view" } },
  "/accounts/[accountId]": { rule: { access: "permission", permission: "accounts.view" } },

  // Route handlers
  "/auth/sign-out": { rule: { methods: { POST: { access: "public" } } } },
  "/api/health": { rule: { methods: { GET: { access: "public" } } } },
  "/api/accounts": { rule: { methods: { GET: { access: "permission", permission: "accounts.view" } } } },
} as const satisfies Registry;

export type RouteId = keyof typeof ROUTES;

export function isRouteId(value: string): value is RouteId {
  return Object.hasOwn(ROUTES, value);
}

/** The rule for a method, or null if the method is not allowed on this route. */
export function ruleFor(entry: RouteEntry, method: string): RouteRule | null {
  if (!("methods" in entry)) return entry;
  const upper = method.toUpperCase();
  const rule = entry.methods[upper as HttpMethod];
  if (rule) return rule;
  // HEAD follows GET, as browsers and Next.js treat them alike.
  if (upper === "HEAD" && entry.methods.GET) return entry.methods.GET;
  return null;
}

// ---------------------------------------------------------------------------
// Matching a request path to a route id
// ---------------------------------------------------------------------------

type Segment = { kind: "static"; value: string } | { kind: "dynamic"; name: string } | { kind: "catchAll"; name: string; optional: boolean };

function parseSegment(segment: string): Segment {
  const optionalCatchAll = /^\[\[\.\.\.(\w+)\]\]$/.exec(segment);
  if (optionalCatchAll) return { kind: "catchAll", name: optionalCatchAll[1], optional: true };
  const catchAll = /^\[\.\.\.(\w+)\]$/.exec(segment);
  if (catchAll) return { kind: "catchAll", name: catchAll[1], optional: false };
  const dynamic = /^\[(\w+)\]$/.exec(segment);
  if (dynamic) return { kind: "dynamic", name: dynamic[1] };
  return { kind: "static", value: segment };
}

function splitPath(path: string): string[] {
  return path.split("/").filter(Boolean);
}

type CompiledRoute = { id: RouteId; segments: Segment[]; score: number[] };

// Static segments beat dynamic ones, which beat catch-alls, as in Next.js.
const COMPILED: CompiledRoute[] = (Object.keys(ROUTES) as RouteId[])
  .map((id) => {
    const segments = splitPath(id).map(parseSegment);
    const score = segments.map((s) => (s.kind === "static" ? 3 : s.kind === "dynamic" ? 2 : 1));
    return { id, segments, score };
  })
  .sort((a, b) => {
    for (let i = 0; i < Math.max(a.score.length, b.score.length); i++) {
      const diff = (b.score[i] ?? 0) - (a.score[i] ?? 0);
      if (diff !== 0) return diff;
    }
    return 0;
  });

export type RouteMatch = { id: RouteId; params: Record<string, string | string[]> };

function decode(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

/** Find the registered route for a request path, or null if none matches. */
export function matchRoute(pathname: string): RouteMatch | null {
  const parts = splitPath(pathname);
  if (parts.some((p) => p === "." || p === "..")) return null;

  for (const route of COMPILED) {
    const params: Record<string, string | string[]> = {};
    let ok = true;
    let i = 0;
    for (const segment of route.segments) {
      if (segment.kind === "catchAll") {
        const rest = parts.slice(i).map(decode);
        if (rest.some((r) => r === null) || (!segment.optional && rest.length === 0)) {
          ok = false;
          break;
        }
        params[segment.name] = rest as string[];
        i = parts.length;
        continue;
      }
      const part = parts[i];
      if (part === undefined) {
        ok = false;
        break;
      }
      if (segment.kind === "static") {
        if (part !== segment.value) {
          ok = false;
          break;
        }
      } else {
        const value = decode(part);
        if (value === null || value.length === 0) {
          ok = false;
          break;
        }
        params[segment.name] = value;
      }
      i++;
    }
    if (ok && i === parts.length) return { id: route.id, params };
  }
  return null;
}
