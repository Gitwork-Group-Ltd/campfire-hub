import Link from "next/link";
import type { Access } from "@/lib/auth/access";
import { navFor } from "@/lib/auth/nav";
import type { RouteId } from "@/lib/auth/routes";

/**
 * The signed-in hub shell: a fixed left sidebar (brand, navigation, user) and
 * the scrollable page body, on the dark surface. Presentational only.
 *
 * It takes the Access the page already loaded with requirePage and builds the
 * nav from the same registry the server checks, so the sidebar can never offer
 * a page the person would be refused.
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
  const scope = access.seeAllAccounts ? "All brands" : "Demo Brand";

  return (
    <div className="hub">
      <aside className="hub-sidebar">
        <div className="hub-brand">
          <span className="hub-flame" aria-hidden="true">
            🔥
          </span>
          <span className="hub-wordmark">
            Campfire <span className="is-muted">Hub</span>
          </span>
        </div>

        <div className="hub-scope-row">
          <span className="hub-scope-label">Workspace</span>
          <span className="hub-scope-value">{scope}</span>
        </div>

        <nav className="hub-nav" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.href === current ? "page" : undefined}
            >
              <span className="hub-nav-icon" aria-hidden="true">
                {ICONS[item.href] ?? ICONS.default}
              </span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="hub-side-foot">
          <span className="hub-tag">CONFIDENTIAL</span>
          <div className="hub-user">
            <span className="hub-avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="hub-user-meta">
              <span className="hub-user-name">{access.fullName ?? "Demo Viewer"}</span>
              <span className="hub-user-sub">{access.kind === "staff" ? "Campfire team" : "Client"}</span>
            </span>
          </div>
        </div>
      </aside>

      <div className="hub-content">
        {access.seeAllAccounts ? null : (
          <div className="hub-demo-banner">
            <strong>Demo</strong>
            <span>Made-up data for showing Hub. No real client is named here.</span>
          </div>
        )}
        <main className="hub-main">{children}</main>
      </div>
    </div>
  );
}

function toInitials(nameOrEmail: string): string {
  const name = nameOrEmail.includes("@") ? nameOrEmail.split("@")[0] : nameOrEmail;
  const parts = name.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}

// Minimal line icons, keyed by route. currentColor so the active state tints them.
const I = (d: React.ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);

const ICONS: Record<string, React.ReactNode> = {
  "/": I(<><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /></>),
  "/work": I(<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M8 4v16" /></>),
  "/organic-social": I(<><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>),
  "/campaigns": I(<><path d="M3 11l15-6v14L3 13z" /><path d="M3 11v2" /></>),
  "/scope": I(<><path d="M4 20V4M4 20h16" /><rect x="7" y="12" width="3" height="5" /><rect x="12" y="8" width="3" height="9" /><rect x="17" y="5" width="3" height="12" /></>),
  "/reports": I(<><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>),
  "/team": I(<><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3 3-5 6-5s6 2 6 5" /><path d="M16 5a3 3 0 010 6M21 20c0-2.5-1.5-4-3.5-4.5" /></>),
  "/people": I(<><circle cx="12" cy="8" r="3.5" /><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" /></>),
  "/approvers": I(<><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" /></>),
  default: I(<circle cx="12" cy="12" r="3" />),
};
