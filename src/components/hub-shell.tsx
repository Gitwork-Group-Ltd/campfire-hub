import Link from "next/link";
import type { Access } from "@/lib/auth/access";
import { navFor } from "@/lib/auth/nav";
import type { RouteId } from "@/lib/auth/routes";

/**
 * The signed-in hub shell: brand, top navigation and the page body, on the
 * dark surface. Presentational only. It takes the Access the page already
 * loaded with requirePage, and builds the nav from the same registry the
 * server checks, so it can never show a page the person would be refused.
 *
 * The brand switcher, theme control and avatar are visual for now; they are
 * wired up when those features land.
 */
export function HubShell({
  access,
  current,
  children,
}: {
  access: Access;
  current: RouteId;
  children: React.ReactNode;
}) {
  const nav = navFor({ signedIn: true, access });
  const initials = toInitials(access.fullName ?? access.email);

  return (
    <div className="hub">
      <header className="hub-header">
        <div className="hub-brand">
          <span className="hub-flame" aria-hidden="true">
            🔥
          </span>
          <span className="hub-wordmark">
            Campfire <span className="is-muted">Hub</span>
          </span>
        </div>

        {access.seeAllAccounts ? <span className="hub-scope">All brands</span> : null}

        <div className="hub-header-right">
          <span className="hub-tag">CONFIDENTIAL</span>
          <span className="hub-avatar" aria-hidden="true">
            {initials}
          </span>
        </div>
      </header>

      <nav className="hub-nav" aria-label="Main">
        {nav.map((item) => (
          <Link key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>

      <main className="hub-main">{children}</main>
    </div>
  );
}

function toInitials(nameOrEmail: string): string {
  const name = nameOrEmail.includes("@") ? nameOrEmail.split("@")[0] : nameOrEmail;
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}
