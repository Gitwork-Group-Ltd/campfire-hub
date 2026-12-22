"use client";

import { ChevronsUpDown, Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { enterDemo } from "@/app/sign-in/actions";
import type { DemoPersonaKey } from "@/lib/auth/demo";

type PersonaOption = {
  key: DemoPersonaKey;
  label: string;
  sublabel: string;
};

/**
 * The persona switcher, shown only in demo mode. A single compact trigger shows
 * the active persona; opening it reveals the other roles as a dropdown menu, so
 * the sidebar foot stays tidy. Picking a role signs in as that real demo user,
 * so the whole screen re-renders under their real role and row-level security.
 * It is not a front-end mask: the view you get is the view that user would get.
 */
export function DemoSwitcher({
  personas,
  activeKey,
}: {
  personas: PersonaOption[];
  activeKey: DemoPersonaKey | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [switching, setSwitching] = useState<DemoPersonaKey | null>(null);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const active = personas.find((p) => p.key === activeKey) ?? personas[0];
  // While a switch is in flight the real sign-in + re-render takes a beat, so
  // show the role being switched TO straight away, with a spinner, rather than
  // leaving the trigger looking idle.
  const shown = (pending && switching && personas.find((p) => p.key === switching)) || active;

  // Close on outside click or Escape, the way a menu is expected to behave.
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function switchTo(key: DemoPersonaKey) {
    setOpen(false);
    if (key === activeKey || pending) return;
    setSwitching(key);
    startTransition(async () => {
      const result = await enterDemo(key);
      if (result.ok) {
        // Land on home so the new role never sits on a page it cannot see.
        router.replace("/");
        router.refresh();
      } else {
        setSwitching(null);
      }
    });
  }

  return (
    <div className="demo-switcher" ref={rootRef}>
      <span className="demo-switcher-label" id="demo-switcher-label">
        Demo · view as
      </span>
      <button
        type="button"
        className="demo-switcher-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-labelledby="demo-switcher-label"
        aria-busy={pending || undefined}
        disabled={pending}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="demo-switcher-trigger-text">
          <span className="demo-switcher-trigger-label">{shown?.label}</span>
          <span className="demo-switcher-trigger-sub">
            {pending ? "Switching…" : shown?.sublabel}
          </span>
        </span>
        {pending ? (
          <Loader2 className="cf-spin" size={15} strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <ChevronsUpDown size={15} strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>

      {open ? (
        <div className="demo-switcher-menu" role="menu" aria-labelledby="demo-switcher-label">
          {personas.map((p) => {
            const isActive = p.key === activeKey;
            return (
              <button
                key={p.key}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                aria-busy={switching === p.key || undefined}
                className="demo-switcher-item"
                onClick={() => switchTo(p.key)}
              >
                <span className="demo-switcher-item-text">
                  <span className="demo-switcher-item-label">{p.label}</span>
                  <span className="demo-switcher-item-sub">{p.sublabel}</span>
                </span>
                {isActive ? <Check size={15} strokeWidth={2.2} aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
