"use client";

import {
  BadgeCheck,
  Building2,
  BarChart3,
  Circle,
  Clapperboard,
  ClipboardList,
  Contact,
  Home,
  LayoutGrid,
  LogOut,
  type LucideIcon,
  Megaphone,
  Menu,
  MessagesSquare,
  Plug,
  Receipt,
  Scale,
  Settings,
  Share2,
  Target,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { DemoPersonaKey } from "@/lib/auth/demo";
import { DemoSwitcher } from "./demo-switcher";

/**
 * The persistent hub chrome: a left sidebar on desktop, a top bar with a slide
 * out menu on mobile. It lives in the hub layout, so it is NOT re-rendered when
 * the page changes, the sidebar stays put and navigation is a soft client
 * transition. Active state is read from the URL with usePathname, so it updates
 * on navigation without the shell re-rendering.
 *
 * Layout: the active brand/client sits at the TOP (white-labelled per client);
 * the account block and the demo persona switcher sit together at the BOTTOM.
 */

export type NavItem = { href: string; label: string; soon?: boolean };
export type ChromeUser = { name: string; sub: string; initials: string };
export type ChromeBrand = { name: string; nameMuted?: string | null; sub: string; mark: ReactNode };
export type DemoControls = {
  personas: { key: DemoPersonaKey; label: string; sublabel: string }[];
  activeKey: DemoPersonaKey | null;
};

export function HubChrome({
  items,
  user,
  brand,
  demo,
  demoMode = false,
}: {
  items: NavItem[];
  user: ChromeUser;
  brand: ChromeBrand;
  demo?: DemoControls | null;
  /** Demo login is on for this session: show the "Exit demo" control so a
   * presenter can always sign out, even from a session with no persona. */
  demoMode?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  const brandBlock = (
    <div className="hub-brand">
      <span className="hub-brandmark" aria-hidden="true">
        {brand.mark}
      </span>
      <span className="hub-brand-text">
        <span className="hub-brand-name">
          {brand.name}
          {brand.nameMuted ? <span className="is-muted"> {brand.nameMuted}</span> : null}
        </span>
        <span className="hub-brand-sub">{brand.sub}</span>
      </span>
    </div>
  );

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
            {item.soon ? <span className="hub-nav-soon">Soon</span> : null}
          </Link>
        );
      })}
    </nav>
  );

  const account = (
    <div className="hub-account">
      <div className="hub-user">
        <span className="hub-avatar" aria-hidden="true">
          {user.initials}
        </span>
        <span className="hub-user-meta">
          <span className="hub-user-name">{user.name}</span>
          <span className="hub-user-sub">{user.sub}</span>
        </span>
      </div>
      <Link href="/settings" className="hub-icon-btn" aria-label="Account settings">
        <Settings size={18} strokeWidth={1.8} />
      </Link>
    </div>
  );

  const foot = (
    <div className="hub-side-foot">
      {demo && demo.activeKey ? (
        <DemoSwitcher personas={demo.personas} activeKey={demo.activeKey} />
      ) : null}
      {/* The identity bar: its top rule is meant to line up with the content
       * footer's rule, so it sits below the (variable-height) switcher and holds
       * only the account block and the demo exit. */}
      <div className="hub-side-footbar">
        {account}
        {demoMode ? (
          <form action="/auth/sign-out" method="post">
            <button type="submit" className="hub-demo-exit">
              <LogOut size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>Exit demo</span>
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hub-sidebar">
        {brandBlock}
        {nav}
        {foot}
      </aside>

      {/* Mobile top bar */}
      <header className="hub-topbar">
        {brandBlock}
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
              {brandBlock}
              <button
                type="button"
                className="hub-menu-btn"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <X size={22} />
              </button>
            </div>
            {nav}
            {foot}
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
  "/community": MessagesSquare,
  "/creators": Users,
  "/scope": Target,
  "/reports": BarChart3,
  "/team": Users,
  "/people": Contact,
  "/approvers": BadgeCheck,
  "/invoices": Receipt,
  "/tools": LayoutGrid,
  "/clients": Building2,
  "/integrations": Plug,
  "/hook-book": Clapperboard,
  "/legal": Scale,
  "/settings": Settings,
};
