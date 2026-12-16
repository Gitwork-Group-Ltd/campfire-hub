import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isAccountScoped } from "./authorize";
import { HTTP_METHODS, matchRoute, ROUTES, type RouteEntry, type RouteId } from "./routes";

/**
 * "Blocked unless allowed", enforced at build time. This test fails when:
 *   - a page.tsx or route.ts has no entry in ROUTES,
 *   - an entry in ROUTES has no file,
 *   - a non-public page does not call requirePage() with its own route id,
 *   - a route handler export is not wrapped in withRoute() with its own route id,
 *   - a route handler exports a method its entry does not allow (or the reverse),
 *   - an account-scoped route is public.
 */

const APP_DIR = path.resolve(__dirname, "../../app");

type RouteFile = { id: string; kind: "page" | "route"; file: string };

function findRouteFiles(dir: string, segments: string[] = []): RouteFile[] {
  const found: RouteFile[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Private folders (_name) are not routes.
      if (entry.name.startsWith("_")) continue;
      found.push(...findRouteFiles(full, [...segments, entry.name]));
      continue;
    }
    const match = /^(page|route)\.(tsx|ts|jsx|js)$/.exec(entry.name);
    if (!match) continue;
    found.push({ id: toRouteId(segments, full), kind: match[1] as "page" | "route", file: full });
  }
  return found;
}

function toRouteId(segments: string[], file: string): string {
  const kept = segments.filter((s) => {
    if (/^\(\.{1,3}\)/.test(s)) {
      throw new Error(`${file}: intercepting routes are not supported by the route registry yet. Add support first.`);
    }
    if (s.startsWith("@")) {
      throw new Error(`${file}: parallel routes are not supported by the route registry yet. Add support first.`);
    }
    // Route groups do not appear in the URL.
    return !(s.startsWith("(") && s.endsWith(")"));
  });
  return "/" + kept.join("/");
}

function isPublic(entry: RouteEntry): boolean {
  if (!("methods" in entry)) return entry.access === "public";
  return Object.values(entry.methods).every((rule) => rule?.access === "public");
}

const files = findRouteFiles(APP_DIR);
const ids = Object.keys(ROUTES) as RouteId[];

describe("route registry", () => {
  it("finds the app's routes", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files.map((f) => [f.id, f] as const))("%s is listed in ROUTES", (id) => {
    expect(ids, `Add "${id}" to ROUTES in src/lib/auth/routes.ts with the permission it needs`).toContain(id);
  });

  it.each(ids)("%s has a page or route file", (id) => {
    expect(files.map((f) => f.id), `ROUTES lists "${id}" but no page.tsx or route.ts exists for it`).toContain(id);
  });

  it("has no route that is both a page and a route handler", () => {
    const pageIds = new Set(files.filter((f) => f.kind === "page").map((f) => f.id));
    const clashes = files.filter((f) => f.kind === "route" && pageIds.has(f.id)).map((f) => f.id);
    expect(clashes).toEqual([]);
  });

  it.each(ids.filter(isAccountScoped))("%s is account scoped, so it is not public", (id) => {
    expect(isPublic(ROUTES[id].rule)).toBe(false);
  });
});

describe.each(files.filter((f) => f.kind === "page").map((f) => [f.id, f] as const))("page %s", (id, file) => {
  const source = readFileSync(file.file, "utf8");
  const entry = ROUTES[id as RouteId];

  it("has one rule for every method (pages also receive server action POSTs)", () => {
    expect(entry && "methods" in entry.rule).toBe(false);
  });

  it("calls requirePage with its own route id, unless public", () => {
    if (!entry || isPublic(entry.rule)) return;
    const calls = [...source.matchAll(/requirePage\(\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1]);
    expect(calls.length, `${path.relative(process.cwd(), file.file)} must call requirePage("${id}")`).toBeGreaterThan(0);
    expect(new Set(calls)).toEqual(new Set([id]));
  });
});

describe.each(files.filter((f) => f.kind === "route").map((f) => [f.id, f] as const))("route handler %s", (id, file) => {
  const source = readFileSync(file.file, "utf8");
  const entry = ROUTES[id as RouteId];
  const exported = [...source.matchAll(/export\s+(?:async\s+)?(?:const|function|let|var)\s+(\w+)/g)].map((m) => m[1]);
  const methods = exported.filter((name) => (HTTP_METHODS as readonly string[]).includes(name));

  it("exports at least one HTTP method", () => {
    expect(methods.length).toBeGreaterThan(0);
  });

  it.each(methods)("wraps %s in withRoute with its own route id", (method) => {
    const wrapped = new RegExp(`export\\s+const\\s+${method}\\s*=\\s*withRoute\\(\\s*["'\`]([^"'\`]+)["'\`]`).exec(source);
    expect(wrapped, `${method} in ${path.relative(process.cwd(), file.file)} must be: export const ${method} = withRoute("${id}", …)`).not.toBeNull();
    expect(wrapped?.[1]).toBe(id);
  });

  it("allows exactly the methods it exports", () => {
    if (!entry || !("methods" in entry.rule)) return;
    expect(new Set(methods)).toEqual(new Set(Object.keys(entry.rule.methods)));
  });
});

describe("matchRoute", () => {
  it.each([
    ["/", "/"],
    ["/accounts", "/accounts"],
    ["/accounts/", "/accounts"],
    ["/accounts/abc", "/accounts/[accountId]"],
    ["/api/accounts", "/api/accounts"],
  ])("%s matches %s", (pathname, id) => {
    expect(matchRoute(pathname)?.id).toBe(id);
  });

  it("captures params", () => {
    expect(matchRoute("/accounts/a%20b")?.params).toEqual({ accountId: "a b" });
  });

  it.each(["/nope", "/accounts/abc/extra", "/api", "/api/accounts/x", "/accounts/..", "/accounts/%E0%A4%A"])(
    "%s matches nothing, so the proxy refuses it",
    (pathname) => {
      expect(matchRoute(pathname)).toBeNull();
    },
  );
});
