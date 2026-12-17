"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

/**
 * The persistent hub chrome: a left sidebar on desktop, a top bar with a slide
 * out menu on mobile. It lives in the hub layout, so it is NOT re-rendered when
 * the page changes, the sidebar stays put and navigation is a soft client
 * transition. Active state is read from the URL with usePathname, so it updates
 * on navigation without the shell re-rendering.
 */

export type NavItem = { href: string; label: string };
export type ChromeUser = { name: string; sub: string; initials: string };

export function HubChrome({
  items,
  user,
  scope,
}: {
  items: NavItem[];
  user: ChromeUser;
  scope: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  const nav = (
    <nav className="hub-nav" aria-label="Main">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? "page" : undefined}
          onClick={() => setOpen(false)}
        >
          <span className="hub-nav-icon" aria-hidden="true">
            {ICONS[item.href] ?? ICONS.default}
          </span>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );

  const brand = (
    <div className="hub-brand">
      <span className="hub-flame" aria-hidden="true">
        🔥
      </span>
      <span className="hub-wordmark">
        Campfire <span className="is-muted">Hub</span>
      </span>
    </div>
  );

  const userBlock = (
    <div className="hub-user">
      <span className="hub-avatar" aria-hidden="true">
        {user.initials}
      </span>
      <span className="hub-user-meta">
        <span className="hub-user-name">{user.name}</span>
        <span className="hub-user-sub">{user.sub}</span>
      </span>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hub-sidebar">
        {brand}
        <div className="hub-scope-row">
          <span className="hub-scope-label">Workspace</span>
          <span className="hub-scope-value">{scope}</span>
        </div>
        {nav}
        <div className="hub-side-foot">
          <span className="hub-tag">CONFIDENTIAL</span>
          {userBlock}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="hub-topbar">
        {brand}
        <button
          type="button"
          className="hub-menu-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? CLOSE_ICON : MENU_ICON}
        </button>
      </header>

      {/* Mobile drawer */}
      {open ? (
        <div className="hub-drawer-overlay" onClick={() => setOpen(false)}>
          <div className="hub-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="hub-drawer-head">
              {brand}
              <button
                type="button"
                className="hub-menu-btn"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                {CLOSE_ICON}
              </button>
            </div>
            <div className="hub-scope-row">
              <span className="hub-scope-label">Workspace</span>
              <span className="hub-scope-value">{scope}</span>
            </div>
            {nav}
            <div className="hub-side-foot">
              <span className="hub-tag">CONFIDENTIAL</span>
              {userBlock}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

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
  "/invoices": I(<><path d="M6 2h9l3 3v17l-3-2-2 2-2-2-2 2-2-2-2 2V2z" /><path d="M9 8h6M9 12h6" /></>),
  "/tools": I(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>),
  "/settings": I(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 007 19.3a1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00-1.1-2.7H1a2 2 0 110-4h.1A1.6 1.6 0 002.6 7a1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1A1.6 1.6 0 007 2.6 1.6 1.6 0 008 1.1V1a2 2 0 114 0v.1A1.6 1.6 0 0017 2.6a1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V7a1.6 1.6 0 001.1 1.5H23a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z" /></>),
  default: I(<circle cx="12" cy="12" r="3" />),
};

const MENU_ICON = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

const CLOSE_ICON = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
