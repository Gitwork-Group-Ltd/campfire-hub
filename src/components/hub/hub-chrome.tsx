"use client";

import {
  BadgeCheck,
  BarChart3,
  Circle,
  ClipboardList,
  Contact,
  Home,
  LayoutGrid,
  type LucideIcon,
  Megaphone,
  Menu,
  Receipt,
  Settings,
  Share2,
  Target,
  Users,
  X,
} from "lucide-react";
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
      {items.map((item) => {
        const Icon = NAV_ICONS[item.href] ?? Circle;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            <span className="hub-nav-icon" aria-hidden="true">
              <Icon size={18} strokeWidth={1.8} />
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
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
          {open ? <X size={22} /> : <Menu size={22} />}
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
                <X size={22} />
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

// Nav icons from lucide-react, the project's icon library. One named icon per
// route; never hand-draw an SVG path. To add a route, import its icon and map it.
const NAV_ICONS: Record<string, LucideIcon> = {
  "/": Home,
  "/work": ClipboardList,
  "/organic-social": Share2,
  "/campaigns": Megaphone,
  "/scope": Target,
  "/reports": BarChart3,
  "/team": Users,
  "/people": Contact,
  "/approvers": BadgeCheck,
  "/invoices": Receipt,
  "/tools": LayoutGrid,
  "/settings": Settings,
};
