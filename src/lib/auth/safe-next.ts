/**
 * Where to send someone after sign-in. Only same-site paths are allowed, so a
 * crafted link cannot bounce a signed-in person to another site.
 */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  try {
    const url = new URL(next, "http://hub.invalid");
    if (url.origin !== "http://hub.invalid") return "/";
    if (url.pathname === "/sign-in") return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}
